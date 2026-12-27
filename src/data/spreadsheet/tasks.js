export const SPREADSHEET_TASKS = [
  {
    id: 'total',
    prompt: 'Cell A1 contains 12 and A2 contains 18. Write a SUM formula in A3 to add them.',
    cells: { A1: 12, A2: 18 },
    checks: [{ cell: 'A3', expectedFormula: '=SUM(A1:A2)', expectedVal: 30 }],
  },
  {
    id: 'mean',
    prompt: 'Cells B1, B2 and B3 contain 45, 60 and 75. Use AVERAGE in B4 to find the mean.',
    cells: { B1: 45, B2: 60, B3: 75 },
    checks: [{ cell: 'B4', expectedFormula: '=AVERAGE(B1:B3)', expectedVal: 60 }],
  },
]
