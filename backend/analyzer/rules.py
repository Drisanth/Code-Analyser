import ast
import tempfile
import subprocess
import json
import os

class RiskVisitor(ast.NodeVisitor):
    def __init__(self):
        self.issues = []

    def visit_Call(self, node):
        # Look for dangerous functions
        if isinstance(node.func, ast.Name):
            if node.func.id == "eval":
                self.issues.append({
                    "type": "Dangerous Function Call",
                    "severity": "High",
                    "line": getattr(node, "lineno", 0),
                    "suggestion": "Avoid using eval() as it can execute malicious code. Use ast.literal_eval() instead."
                })
            elif node.func.id == "exec":
                self.issues.append({
                    "type": "Dangerous Function Call",
                    "severity": "High",
                    "line": getattr(node, "lineno", 0),
                    "suggestion": "Avoid using exec() as it can execute malicious code."
                })
        self.generic_visit(node)
        
    def visit_ExceptHandler(self, node):
        # Look for bare excepts
        if node.type is None:
            self.issues.append({
                "type": "Code Smell",
                "severity": "Medium",
                "line": getattr(node, "lineno", 0),
                "suggestion": "Avoid bare except: clauses. Specify the exception type to avoid catching unexpected errors like SystemExit."
            })
        elif isinstance(node.type, ast.Name) and node.type.id == "Exception":
            self.issues.append({
                "type": "Code Smell",
                "severity": "Low",
                "line": getattr(node, "lineno", 0),
                "suggestion": "Catching generic Exception can hide bugs. Try to catch specific exceptions."
            })
        self.generic_visit(node)

    def visit_FunctionDef(self, node):
        # Check for long methods
        # rough approximation using lineno and end_lineno
        if hasattr(node, "end_lineno") and hasattr(node, "lineno"):
            lines = node.end_lineno - node.lineno
            if lines > 50:
                self.issues.append({
                    "type": "Code Smell",
                    "severity": "Medium",
                    "line": getattr(node, "lineno", 0),
                    "suggestion": f"Method '{node.name}' is too long ({lines} lines). Consider breaking it down into smaller functions."
                })
        self.generic_visit(node)

def check_ast_rules(tree: ast.AST):
    visitor = RiskVisitor()
    visitor.visit(tree)
    return visitor.issues

def run_bandit_scan(code: str):
    issues = []
    temp_path = ""
    # Write code to a temp file
    try:
        fd, temp_path = tempfile.mkstemp(suffix=".py")
        with os.fdopen(fd, 'w', encoding='utf-8') as f:
            f.write(code)
            
        # Run bandit: bandit -f json -q temp_path
        # We need to catch exceptions if bandit fails
        # Assuming bandit is installed in the same environment calling this
        result = subprocess.run(
            ["bandit", "-f", "json", "-q", temp_path],
            capture_output=True,
            text=True
        )
        
        # Parse output
        if result.stdout:
            try:
                bandit_output = json.loads(result.stdout)
                for res in bandit_output.get("results", []):
                    # Map bandit severity to our format
                    severity = res.get("issue_severity", "LOW").capitalize()
                    issues.append({
                        "type": f"Security Vulnerability ({res.get('test_name', '')})",
                        "severity": severity,
                        "line": res.get("line_number", 0),
                        "suggestion": res.get("issue_text", "")
                    })
            except json.JSONDecodeError:
                pass
    except Exception as e:
        print(f"Bandit scan failed: {e}")
    finally:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)
            
    return issues
