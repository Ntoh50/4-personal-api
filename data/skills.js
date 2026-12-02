'use strict';

// Sample skill records. IDs are stable integers so /skills/:id is predictable.
const skills = [
  {
    id: 1,
    name: 'JavaScript',
    category: 'Programming Language',
    level: 'Intermediate',
    description: 'Used for building server-side and browser applications.'
  },
  {
    id: 2,
    name: 'Node.js',
    category: 'Runtime',
    level: 'Intermediate',
    description: 'Runs JavaScript outside the browser and powers the API server.'
  },
  {
    id: 3,
    name: 'Express',
    category: 'Framework',
    level: 'Intermediate',
    description: 'Handles HTTP routes, middleware, and JSON responses.'
  },
  {
    id: 4,
    name: 'REST APIs',
    category: 'Backend',
    level: 'Intermediate',
    description: 'Designing predictable, resource-based HTTP endpoints.'
  },
  {
    id: 5,
    name: 'Git & GitHub',
    category: 'Tools',
    level: 'Intermediate',
    description: 'Version control, commits, branches, and remote repositories.'
  },
  {
    id: 6,
    name: 'Problem Solving',
    category: 'Soft Skill',
    level: 'Advanced',
    description: 'Breaking problems into small, testable steps.'
  }
];

module.exports = { skills };
