export const WORD_TASKS = [
  {
    id: 'notice', heading: 'Office Notice',
    prompt: 'Make the heading bold and center it.',
    rubric: { bold: true, center: true },
  },
  {
    id: 'minutes', heading: 'Meeting Minutes',
    prompt: 'Make the heading bold and keep it left-aligned.',
    rubric: { bold: true, center: false },
  },
]

export const WORD_DRILLS = [
  {
    ...WORD_TASKS[0],
    paragraphs: [
      'District Library, Cuttack',
      '12 August 2026',
      'The district library will hold a digital literacy workshop on 21 August 2026 at 10 am in the reading hall. Applicants should register at the help desk by 18 August.',
      'Please bring the following items to the workshop.',
      'Photo identity card',
      'Registration slip',
      'Notebook and pen',
      'District Librarian',
    ],
    checklist: [
      'Make the heading bold and centre it.',
      'Right-align the date below the library name.',
      'Underline the registration deadline, “18 August”.',
      'Turn the three items into a bulleted list.',
      'Italicise “District Librarian” and align it to the right.',
    ],
  },
  {
    ...WORD_TASKS[1],
    paragraphs: [
      'Block Education Office, Puri',
      '5 September 2026',
      'The school development committee met to review preparations for the district science fair. The committee agreed on the following actions.',
      'Invite project proposals from schools.',
      'Arrange transport for students.',
      'Confirm the exhibition venue.',
      'The next meeting will take place on 20 September 2026.',
      'Committee Secretary',
    ],
    checklist: [
      'Make the heading bold and keep it left-aligned.',
      'Italicise the office name.',
      'Justify the paragraph beginning “The school”.',
      'Number the three agreed actions.',
      'Underline the next meeting date, “20 September 2026”.',
    ],
  },
]
