// ============================================================
// firebase-config.js
// ★ここを自分のFirebaseプロジェクトの値に書き換えてください★
// Firebase Console > プロジェクト設定 > マイアプリ > SDK設定
// ============================================================
const firebaseConfig = {
  apiKey: "AIzaSyD7Sknt0AaB-MdTCspig6qmlPD2930vOwE",
  authDomain: "puyo-bootcamp.firebaseapp.com",
  projectId: "puyo-bootcamp",
  storageBucket: "puyo-bootcamp.firebasestorage.app",
  messagingSenderId: "943219722693",
  appId: "1:943219722693:web:fe5aa4d8bb3414248623ac"
};

// Firebase初期化
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// Firestoreのデータ構造メモ:
// coaches/{coachId}   → name, discordWebhook, game, bio
// slots/{slotId}      → coachId, coachName, datetime, status('available'|'booked')
// bookings/{bookingId}→ slotId, coachId, coachName, nickname, discordId, createdAt, status('confirmed'|'cancelled')
