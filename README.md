# quota-band

Claude Code 的 mod：在輸入框上方常駐顯示 Claude 的 5 小時額度與每週額度。

- 剩餘百分比、進度條、重設時間（台北時區 UTC+8）與倒數
- 剩餘低於 20% 變黃，低於 10% 變紅
- 每 30 秒更新倒數，不會額外發出 API 請求

## 安裝

在終端機的 Claude Code 輸入：

```
/plugin install quota-band --marketplace weiyiao/quota-band
```

或在 shell 執行：

```bash
claude plugin install quota-band --marketplace weiyiao/quota-band
```

桌面 app：點輸入框旁的 +，選 Plugins，用 `weiyiao/quota-band` 執行 Add marketplace，再選 Add plugin。

若 repo 是私人的，安裝的電腦必須已有能讀取它的 GitHub 憑證（SSH 金鑰，或 `gh auth login` 後執行 `gh auth setup-git`）。

## 限制

- 安裝後要開新的本機 session 才會顯示；安裝前就開著的 session 不會出現額度列。
- 數字來自這個 session 最近一次收到的 Claude 回應；其他裝置的用量要等下次回應才會反映。
- 第一次回應前沒有資料；過了重設時間會等待新資料，不自行估算。
- 需要 Claude 訂閱方案；沒有額度資料的帳號會顯示「尚無資料」。

## 開發

```bash
claude plugin validate .
claude plugin test .
```
