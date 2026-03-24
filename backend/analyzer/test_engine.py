import pytest
from analyzer.engine import analyze_code

def test_analyze_clean_code():
    code = "def hello():\n    print('Hello World')\n"
    report = analyze_code(code, "python")
    assert report["overall_risk"] == "None"
    assert report["summary"]["total"] == 0

def test_analyze_eval_code():
    code = "user_input = '1+1'\nresult = eval(user_input)\n"
    report = analyze_code(code, "python")
    assert report["overall_risk"] in ["High", "Medium"]
    # Usually bandit flags eval, and our AST flags eval.
    assert len(report["issues"]) > 0

def test_analyze_syntax_error():
    code = "def hello(\n"
    report = analyze_code(code, "python")
    assert report["overall_risk"] == "High"
    assert any("Syntax" in issue["type"] for issue in report["issues"])
