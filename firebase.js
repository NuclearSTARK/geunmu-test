import { initializeApp } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-app.js";
    import { getDatabase, ref, set, onValue, get } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-database.js";

    const firebaseConfig = {
      apiKey: "AIzaSyBQJO6OfvmMCgabMHrdKYfujlbnxsgHcWQ",
      authDomain: "geunmu-test.firebaseapp.com",
      databaseURL: "https://geunmu-test-default-rtdb.asia-southeast1.firebasedatabase.app",
      projectId: "geunmu-test",
      storageBucket: "geunmu-test.firebasestorage.app",
      messagingSenderId: "143856952921",
      appId: "1:143856952921:web:7a41e77826b40c0709b348",
      measurementId: "G-KQCWMQZVT4"
    };

    const app = initializeApp(firebaseConfig);
    const db = getDatabase(app);

    window.firebaseDB = {
      save: (path, data) => set(ref(db, path), data),
      read: (path) => get(ref(db, path)).then(snap => snap.val()),
      listen: (path, callback, onError) => onValue(ref(db, path), snap => callback(snap.val()), error => { console.error('[Firebase listen error]', path, error); if (typeof onError === 'function') onError(error); })
    };

    window.dispatchEvent(new Event("firebase-ready"));
