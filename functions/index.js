// ============================================================
// functions/index.js — Puyo Puyo Bootcamp
// Firebase Cloud Functions: Discord Webhook notifications
//
// Setup / セットアップ:
//   1. firebase init functions  (select JavaScript)
//   2. Place this file in functions/index.js
//   3. cd functions && npm install node-fetch@2
//   4. firebase deploy --only functions
// ============================================================

const functions = require("firebase-functions");
const admin = require("firebase-admin");
const fetch = require("node-fetch");

admin.initializeApp();
const db = admin.firestore();

// ===== On booking created → notify coach via Discord =====
// 予約作成時 → Discordに通知
exports.onBookingCreate = functions
  .region("asia-northeast1") // Tokyo region / 東京リージョン
  .firestore.document("bookings/{bookingId}")
  .onCreate(async (snap, context) => {
    const booking = snap.data();

    // Fetch coach's Webhook URL / コーチのWebhook URLを取得
    const coachDoc = await db.collection("coaches").doc(booking.coachId).get();
    const webhookUrl = coachDoc.data()?.discordWebhook;
    if (!webhookUrl) {
      console.log("No Webhook URL set for coach:", booking.coachId);
      return;
    }

    const dt = booking.datetime.toDate();
    const message = {
      username: "Puyo Puyo Bootcamp Bot",
      avatar_url: "https://cdn-icons-png.flaticon.com/512/2991/2991148.png",
      embeds: [{
        title: "🎮 New Booking! / 新しい予約が入りました！",
        color: 0x00e5ff,
        fields: [
          { name: "📅 Date & Time / 日時",  value: formatDate(dt), inline: true },
          { name: "👤 Player / 受講者",      value: booking.nickname, inline: true },
          { name: "🔗 Discord ID",           value: booking.discordId, inline: true },
          { name: "🏆 Coach / コーチ",       value: booking.coachName, inline: true },
        ],
        timestamp: new Date().toISOString(),
        footer: { text: "Puyo Puyo Bootcamp Reservation System" }
      }]
    };

    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(message)
    });

    console.log("Discord notification sent:", context.params.bookingId);
  });

// ===== On booking cancelled → notify coach =====
// キャンセル時 → Discordに通知
exports.onBookingUpdate = functions
  .region("asia-northeast1")
  .firestore.document("bookings/{bookingId}")
  .onUpdate(async (change) => {
    const before = change.before.data();
    const after  = change.after.data();
    if (before.status === after.status || after.status !== "cancelled") return;

    const coachDoc = await db.collection("coaches").doc(after.coachId).get();
    const webhookUrl = coachDoc.data()?.discordWebhook;
    if (!webhookUrl) return;

    const dt = after.datetime.toDate();
    const message = {
      username: "Puyo Puyo Bootcamp Bot",
      embeds: [{
        title: "❌ Booking Cancelled / 予約がキャンセルされました",
        color: 0xef4444,
        fields: [
          { name: "📅 Date & Time / 日時", value: formatDate(dt), inline: true },
          { name: "👤 Player / 受講者",    value: after.nickname,  inline: true },
          { name: "🔗 Discord ID",         value: after.discordId, inline: true },
        ],
        timestamp: new Date().toISOString(),
        footer: { text: "Puyo Puyo Bootcamp Reservation System" }
      }]
    };

    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(message)
    });
  });

// ===== Reminder: runs every hour, notifies 30 min before session =====
// リマインド: 毎時実行、セッション30分前に通知
exports.reminderJob = functions
  .region("asia-northeast1")
  .pubsub.schedule("every 60 minutes")
  .onRun(async () => {
    const now     = new Date();
    const in30min = new Date(now.getTime() + 30 * 60 * 1000);
    const in31min = new Date(now.getTime() + 31 * 60 * 1000);

    const snap = await db.collection("bookings")
      .where("status", "==", "confirmed")
      .where("datetime", ">=", admin.firestore.Timestamp.fromDate(in30min))
      .where("datetime", "<=", admin.firestore.Timestamp.fromDate(in31min))
      .get();

    for (const doc of snap.docs) {
      const b = doc.data();
      const coachDoc = await db.collection("coaches").doc(b.coachId).get();
      const webhookUrl = coachDoc.data()?.discordWebhook;
      if (!webhookUrl) continue;

      const message = {
        username: "Puyo Puyo Bootcamp Bot",
        embeds: [{
          title: "⏰ Session in 30 minutes! / コーチング30分前です！",
          color: 0xf59e0b,
          description: `${b.nickname}'s session starts in 30 minutes.\n${b.nickname} さんのセッション開始まで30分です。`,
          fields: [
            { name: "📅 Date & Time / 日時", value: formatDate(b.datetime.toDate()), inline: true },
            { name: "🏆 Coach / コーチ",     value: b.coachName, inline: true },
          ],
          timestamp: new Date().toISOString(),
          footer: { text: "Puyo Puyo Bootcamp Reservation System" }
        }]
      };

      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(message)
      });
    }

    console.log(`Reminders sent: ${snap.size}`);
  });

// ===== Utility =====
function formatDate(dt) {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return `${dt.getFullYear()}/${dt.getMonth()+1}/${dt.getDate()} (${days[dt.getDay()]}) ${String(dt.getHours()).padStart(2,"0")}:${String(dt.getMinutes()).padStart(2,"0")}`;
}
