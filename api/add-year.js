import { db, admin } from './firebase.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { userId, newYear, name } = req.body;
    
    const userDoc = await db.collection('users').doc(userId).get();
    if (!userDoc.exists) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const user = userDoc.data();
    const currentYears = user.registeredYears || [];

    if (currentYears.includes(newYear)) {
      return res.status(400).json({ success: false, error: 'Year already registered' });
    }

    // Verify name matches
    if (user.name !== name) {
      return res.status(400).json({ success: false, error: 'Name verification failed' });
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    
    await db.collection('users').doc(userId).update({
      registeredYears: [...currentYears, newYear],
      verificationCode: code,
      codeTimestamp: admin.firestore.Timestamp.now(),
      status: 'pending_addition'
    });

    res.status(200).json({ success: true, code });
  } catch (error) {
    console.error('Add year error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
}