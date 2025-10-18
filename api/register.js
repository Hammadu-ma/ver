import { db, admin } from './firebase.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { name, phone, telegram, year, price } = req.body;
    
    // Generate verification code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    
    const userRecord = {
      name,
      phone,
      telegram: telegram || 'N/A',
      year,
      price,
      verificationCode: code,
      codeTimestamp: admin.firestore.Timestamp.now(),
      registeredYears: [year],
      createdAt: admin.firestore.Timestamp.now(),
      status: 'pending'
    };

    const docRef = await db.collection('users').add(userRecord);
    
    res.status(200).json({ 
      success: true, 
      userId: docRef.id, 
      code 
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
}