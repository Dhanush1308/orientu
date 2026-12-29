export const locations = [
  { id: 'gate', name: 'Main gate', lat: 12.9698, lng: 79.1559 },
  { id: 'admin', name: 'Admin block', lat: 12.9704, lng: 79.1565 },
  { id: 'cs-block', name: 'CS academic block', lat: 12.9710, lng: 79.1570 },
  { id: 'mech-block', name: 'Mechanical block', lat: 12.9712, lng: 79.1578 },
  { id: 'library', name: 'Library', lat: 12.9707, lng: 79.1572 },
  { id: 'food-court', name: 'Food court', lat: 12.9715, lng: 79.1580 },
  { id: 'hostel', name: 'Hostel block', lat: 12.9695, lng: 79.1550 }
];

// Canned directions for common start/end pairs, used for the review-2 demo.
// Falls back to a generic message for any pair not listed here.
export const directionHints = {
  'gate-food-court': 'Walk straight from the main gate, past the admin block, and the food court is on your right.',
  'gate-cs-block': 'From the main gate, head past the library; the CS block is straight ahead.',
  'hostel-cs-block': 'Exit the hostel block, cross past the library, and the CS block is just beyond it.',
  'library-food-court': 'From the library, head east past the admin block to reach the food court.'
};

export function getDirectionHint(startId, endId) {
  const key = `${startId}-${endId}`;
  const reverseKey = `${endId}-${startId}`;
  return (
    directionHints[key] ||
    directionHints[reverseKey] ||
    'Follow the highlighted path on the map between the two points.'
  );
}