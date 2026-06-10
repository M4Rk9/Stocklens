import pandas as pd
from backend.app.services.market import _indicators


def test_indicators_add_expected_columns():
    frame = pd.DataFrame({"Close": range(1, 251)})
    result = _indicators(frame)
    assert {"MA20", "MA50", "MA200", "RSI", "DailyReturn"}.issubset(result.columns)
    assert result["MA20"].iloc[-1] == 240.5
