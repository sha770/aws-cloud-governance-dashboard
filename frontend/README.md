# CloudGuard – AWS Cloud Governance Dashboard (frontend, demo data)

```
npm install
npm run dev
```

All data comes from `src/data/mockData.js` and is clearly labelled DEMO.
`getDemoSnapshot()` returns the same shape a future Flask API would return
(`{ account, scanInfo, inventory, findings, securityGroups, automation }`),
so `App.jsx` can swap it for a `fetch('/api/...')` call later.

Findings already carry `status`, `remediationAvailable` and `remediationStatus`.
Remediation is read-only in this phase – see the marked slot in
`src/components/FindingsTable.jsx` for where a Phase 2 action will go.
