/** Sample catalogue. Phase 3 replaces this file with API calls keyed by the same shelf IDs. */
export type Book = { title: string; author: string; description: string; file?: string }
export type Shelf = { domain: string; category: string; books: Book[] }
const b = (title: string, author: string, description: string, file?: string): Book => ({ title, author, description, file })

export const CATALOGUE: Record<string, Shelf> = {
  'shelf-west-1': { domain: 'Computer Science', category: 'Algorithms and programming', books: [
    b('Open Data Structures', 'Pat Morin', 'Lists, trees, hash tables and graphs, with implementations and analysis.'),
    b('Think Python', 'Allen B. Downey', 'An introduction to programming that teaches you to think in Python.'),
    b('Eloquent JavaScript', 'Marijn Haverbeke', 'JavaScript and programming fundamentals, with exercises.')] },
  'shelf-east-1': { domain: 'Computer Science', category: 'Networks and machine learning', books: [
    b('Computer Networks: A Systems Approach', 'Larry Peterson and Bruce Davie', 'How networks are designed, layer by layer.'),
    b('Dive into Deep Learning', 'Aston Zhang and co-authors', 'Deep learning explained with runnable code.')] },
  'shelf-west-2': { domain: 'Mathematics', category: 'Geometry and calculus', books: [
    b('Elements', 'Euclid', 'The classic axiomatic treatment of geometry and number.'),
    b('Calculus Made Easy', 'Silvanus P. Thompson', 'A plain-spoken introduction to calculus, first published in 1910.')] },
  'shelf-east-2': { domain: 'Science', category: 'Physics', books: [
    b('Opticks', 'Isaac Newton', 'Experiments on light and colour.'),
    b('Relativity: The Special and General Theory', 'Albert Einstein', 'Einstein’s own account for general readers.')] },
  'shelf-west-3': { domain: 'Business and Economics', category: 'Political economy', books: [
    b('The Wealth of Nations', 'Adam Smith', 'Labour, markets and the sources of national prosperity.', '3300.txt'),
    b('Principles of Political Economy', 'John Stuart Mill', 'Production, distribution and the role of government.')] },
  'shelf-east-3': { domain: 'Literature', category: 'Novels', books: [
    b('Pride and Prejudice', 'Jane Austen', 'Manners, marriage and first impressions.', '1342.txt'),
    b('Frankenstein', 'Mary Shelley', 'A scientist and the being he creates.', '84.txt')] },
  'shelf-west-4': { domain: 'History', category: 'Ancient world', books: [
    b('Histories', 'Herodotus', 'The Greco-Persian wars and the peoples around them.', '2707.txt'),
    b('The Decline and Fall of the Roman Empire', 'Edward Gibbon', 'Rome’s long decline, in several volumes.')] },
  'shelf-east-4': { domain: 'Health and Biology', category: 'Life and care', books: [
    b('On the Origin of Species', 'Charles Darwin', 'The case for evolution by natural selection.', '1228.txt'),
    b('Notes on Nursing', 'Florence Nightingale', 'Practical principles of caring for the sick.')] },
}
