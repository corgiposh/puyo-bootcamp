// ============================================================
// firebase-config.js
// ★ここを自分のFirebaseプロジェクトの値に書き換えてください★
// Firebase Console > プロジェクト設定 > マイアプリ > SDK設定
// ============================================================
const firebaseConfig = {
    apiKey: "AIzaSyCxn42uN1C3SyXClBr4FfEU_Fgp8L61PpM",
    authDomain: "puyopuyobootcamp-caoching.firebaseapp.com",
    projectId: "puyopuyobootcamp-caoching",
    storageBucket: "puyopuyobootcamp-caoching.firebasestorage.app",
    messagingSenderId: "186367378692",
    appId: "1:186367378692:web:b235eafe6fd6c2819afc51",

};

// Firebase初期化
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// Firestoreのデータ構造メモ:
// coaches/{coachId}   → name, discordWebhook, game, bio
// slots/{slotId}      → coachId, coachName, datetime, status('available'|'booked')
// bookings/{bookingId}→ slotId, coachId, coachName, nickname, discordId, createdAt, status('confirmed'|'cancelled')
