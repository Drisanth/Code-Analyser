import ast
from typing import Dict, Any, List
from .rules import check_ast_rules, run_bandit_scan

def analyze_code(code: str, language: str) -> Dict[str, Any]:
    issues = []
    
    if language.lower() == "python":
        issues.extend(_analyze_python(code))
    else:
        issues.append({
            "type": "Unsupported Language",
            "severity": "Low",
            "line": 0,
            "suggestion": f"Analysis for {language} is not yet fully implemented. Displaying placeholder."
        })
        
    # Calculate risk score based on issues
    high = sum(1 for i in issues if i["severity"].lower() == "high")
    medium = sum(1 for i in issues if i["severity"].lower() == "medium")
    low = sum(1 for i in issues if i["severity"].lower() == "low")
    
    if high > 0:
        overall_risk = "High"
    elif medium > 0:
        overall_risk = "Medium"
    elif low > 0:
        overall_risk = "Low"
    else:
        overall_risk = "None"
        
    return {
        "overall_risk": overall_risk,
        "summary": {
            "high": high,
            "medium": medium,
            "low": low,
            "total": len(issues)
        },
        "issues": issues
    }

def _analyze_python(code: str) -> List[Dict[str, Any]]:
    issues = []
    # 1. AST Analysis for Code Smells & basic vulns
    try:
        tree = ast.parse(code)
        ast_issues = check_ast_rules(tree)
        issues.extend(ast_issues)
    except SyntaxError as e:
        issues.append({
            "type": "Syntax Error",
            "severity": "High",
            "line": getattr(e, "lineno", 0),
            "suggestion": f"Fix syntax error: {e.msg}"
        })
        return issues # Cannot proceed with AST if syntax is invalid
        
    # 2. Bandit scan for deeper security vulnerabilities
    bandit_issues = run_bandit_scan(code)
    issues.extend(bandit_issues)
    
    return issues
