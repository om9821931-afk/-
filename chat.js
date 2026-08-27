// ============================================================
// CODE MAFIA — CHAT.JS
// Firebase + Firestore + Storage + WebRTC
// Improved / Fixed Version
// ============================================================

import { initializeApp } from
    "https://www.gstatic.com/firebasejs/12.18.0/firebase-app.js";

import {
    getAuth,
    onAuthStateChanged,
    updateProfile,
    signOut
} from
    "https://www.gstatic.com/firebasejs/12.18.0/firebase-auth.js";

import {
    getFirestore,
    collection,
    addDoc,
    setDoc,
    getDoc,
    updateDoc,
    deleteDoc,
    doc,
    query,
    orderBy,
    onSnapshot,
    serverTimestamp,
    where,
    getDocs,
    limit,
    arrayUnion,
    arrayRemove
} from
    "https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js";

import {
    getStorage,
    ref,
    uploadBytes,
    getDownloadURL
} from
    "https://www.gstatic.com/firebasejs/12.18.0/firebase-storage.js";


// ============================================================
// FIREBASE
// ============================================================

const firebaseConfig = {
    apiKey: "AIzaSyDK7eTqOXsfqnF4gOBpz58uHM2jKx3dF2A",
    authDomain: "code-mafia-b27e1.firebaseapp.com",
    projectId: "code-mafia-b27e1",
    storageBucket: "code-mafia-b27e1.firebasestorage.app",
    messagingSenderId: "200054721538",
    appId: "1:200054721538:web:f21dab506d4e46df962b1b"
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);


// ============================================================
// DOM HELPER
// ============================================================

const $ = id => document.getElementById(id);


// ============================================================
// DOM
// ============================================================

const chatList = $("chatList");
const searchInput = $("searchInput");
const clearSearchButton = $("clearSearchButton");

const chatEmptyState = $("chatEmptyState");
const activeChat = $("activeChat");
const backToChatsButton = $("backToChatsButton");

const chatAvatar = $("chatAvatar");
const chatTitle = $("chatTitle");
const chatStatus = $("chatStatus");
const chatOnlineDot = $("chatOnlineDot");

const messages = $("messages");
const messageInput = $("messageInput");
const sendButton = $("sendButton");

const attachmentButton = $("attachmentButton");
const attachmentMenu = $("attachmentMenu");

const imageButton = $("imageButton");
const imageInput = $("imageInput");
const cameraButton = $("cameraButton");

const emojiButton = $("emojiButton");
const emojiPicker = $("emojiPicker");
const emojiGrid = $("emojiGrid");
const emojiCategories = $("emojiCategories");
const closeEmojiButton = $("closeEmojiButton");

const voiceButton = $("voiceButton");

const profileButton = $("profileButton");
const profileModal = $("profileModal");
const closeProfileModal = $("closeProfileModal");

const profileImage = $("profileImage");
const modalProfileImage = $("modalProfileImage");
const profileName = $("profileName");
const profileEmail = $("profileEmail");

const newNameInput = $("newNameInput");
const profileBioInput = $("profileBioInput");
const profileImageInput = $("profileImageInput");
const saveProfileButton = $("saveProfileButton");
const logoutButton = $("logoutButton");

const newChatButton = $("newChatButton");
const startChatButton = $("startChatButton");
const newChatModal = $("newChatModal");
const closeNewChatModal = $("closeNewChatModal");
const newChatEmail = $("newChatEmail");
const userSearchResult = $("userSearchResult");
const resultAvatar = $("resultAvatar");
const resultName = $("resultName");
const resultEmail = $("resultEmail");
const startPrivateChatButton = $("startPrivateChatButton");
const newChatMessage = $("newChatMessage");

const groupModal = $("groupModal");
const closeGroupModal = $("closeGroupModal");
const groupNameInput = $("groupNameInput");
const groupMemberInput = $("groupMemberInput");
const addGroupMemberButton = $("addGroupMemberButton");
const selectedMembers = $("selectedMembers");
const createGroupButton = $("createGroupButton");
const groupMessage = $("groupMessage");

const chatSearchButton = $("chatSearchButton");
const chatSearch = $("chatSearch");
const chatSearchInput = $("chatSearchInput");
const closeChatSearch = $("closeChatSearch");

const typingIndicator = $("typingIndicator");

const attachmentPreview = $("attachmentPreview");
const previewImage = $("previewImage");
const previewFileName = $("previewFileName");
const cancelAttachment = $("cancelAttachment");

const audioCallButton = $("audioCallButton");
const videoCallButton = $("videoCallButton");

const callModal = $("callModal");
const callAvatar = $("callAvatar");
const callUserName = $("callUserName");
const callStatusText = $("callStatusText");
const callTimer = $("callTimer");

const remoteVideo = $("remoteVideo");
const localVideo = $("localVideo");

const muteCallButton = $("muteCallButton");
const cameraCallButton = $("cameraCallButton");
const speakerCallButton = $("speakerCallButton");
const endCallButton = $("endCallButton");

const incomingCall = $("incomingCall");
const incomingCallAvatar = $("incomingCallAvatar");
const incomingCallName = $("incomingCallName");
const incomingCallType = $("incomingCallType");
const rejectCallButton = $("rejectCallButton");
const acceptCallButton = $("acceptCallButton");

const contextMenu = $("contextMenu");
const contextInfo = $("contextInfo");
const contextPin = $("contextPin");
const contextMute = $("contextMute");
const contextDelete = $("contextDelete");

const toast = $("toast");
const toastText = $("toastText");
const toastIcon = $("toastIcon");


// ============================================================
// STATE
// ============================================================

let currentUser = null;

let currentChatId = null;
let currentChatData = null;
let currentChatUserId = null;

let unsubscribeChats = null;
let unsubscribeMessages = null;
let unsubscribeIncomingCalls = null;
let unsubscribeCall = null;

let currentSearchText = "";

let selectedGroupMembers = [];

let pendingImageFile = null;

let mediaRecorder = null;
let audioChunks = [];
let recording = false;
let recordingStream = null;

let peerConnection = null;
let localStream = null;

let currentCallId = null;
let currentCallType = null;
let isCaller = false;

let incomingCallData = null;

let callStartTime = null;
let callTimerInterval = null;

let speakerEnabled = true;

let currentContextChatId = null;

let selectedEmojiCategory = "smileys";

let callCandidatesUnsubscribe = null;
let processedCandidateIds = new Set();


// ============================================================
// EMOJIS
// ============================================================

const emojiData = {

    smileys: [
        "😀","😃","😄","😁","😆","😅","😂","🤣",
        "😊","😇","🙂","🙃","😉","😌","😍","🥰",
        "😘","😗","😙","😚","😋","😛","😝","😜",
        "🤪","🤨","🧐","🤓","😎","🥳","😏","😒",
        "😞","😔","😟","😕","🙁","☹️","😣","😖",
        "😫","😩","🥺","😢","😭","😤","😠","😡",
        "🤬","🤯","😳","🥶","🥵","😱","😨","😰",
        "😴","🤗","🤔","🫡","🤭","🤫","🤥","😶"
    ],

    people: [
        "👋","🤚","🖐️","✋","🖖","👌","🤌","🤏",
        "✌️","🤞","🤟","🤘","🤙","👈","👉","👆",
        "👇","☝️","👍","👎","✊","👊","👏","🙌",
        "🙏","💪","🫶","❤️","🧡","💛","💚","💙",
        "💜","🖤","🤍","🤎"
    ],

    animals: [
        "🐶","🐱","🐭","🐹","🐰","🦊","🐻","🐼",
        "🐨","🐯","🦁","🐮","🐷","🐸","🐵","🙈",
        "🙉","🙊","🐔","🐧","🐦","🐤","🦄","🐝",
        "🦋","🐌","🐞","🐢","🐍","🦖","🐙","🦀"
    ],

    food: [
        "🍏","🍎","🍐","🍊","🍋","🍌","🍉","🍇",
        "🍓","🫐","🍒","🍑","🍍","🥝","🍅","🥑",
        "🍕","🍔","🍟","🌭","🌮","🌯","🍿","🍩",
        "🍪","🎂","🍰","🍫","🍭","☕","🧃","🥤"
    ],

    activities: [
        "⚽","🏀","🏈","⚾","🎾","🏐","🏆","🥇",
        "🎮","🎯","🎲","🎨","🎸","🎤","🎧","🎬",
        "🚗","✈️","🚀","🏖️","🏝️","⛺","🎉","🎊"
    ],

    objects: [
        "💡","📱","💻","⌨️","🖥️","📷","📸","🎥",
        "🎙️","📞","🔔","💎","💰","🔑","🔒","🔓",
        "📚","📖","✏️","📝","📌","📍","🚀","⚡"
    ],

    symbols: [
        "❤️","🧡","💛","💚","💙","💜","🖤","🤍",
        "🤎","💔","❣️","💕","💞","💓","💗","💖",
        "💘","💝","💯","🔥","✨","⭐","🌟","⚡",
        "✅","❌","❗","❓","⭕","➕","➖"
    ]
};


// ============================================================
// HELPERS
// ============================================================

function avatarURL(name = "User") {

    return (
        "https://ui-avatars.com/api/?" +
        "name=" + encodeURIComponent(name) +
        "&background=00ff88&color=031108"
    );
}


function escapeHTML(text = "") {

    return String(text)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}


function safeURL(url = "") {

    try {

        const parsed = new URL(url);

        if (
            parsed.protocol === "https:" ||
            parsed.protocol === "http:"
        ) {

            return parsed.href;
        }

    } catch {}

    return "";
}


function showToast(text, icon = "✓") {

    if (!toast) return;

    if (toastText)
        toastText.textContent = text;

    if (toastIcon)
        toastIcon.textContent = icon;

    toast.classList.remove("hidden");

    clearTimeout(showToast.timer);

    showToast.timer = setTimeout(() => {

        toast.classList.add("hidden");

    }, 3000);
}


function showMessage(element, text, error = false) {

    if (!element) return;

    element.textContent = text;

    element.style.color =
        error ? "#ff5c6c" : "#00ff88";
}


function formatTime(timestamp) {

    if (!timestamp) return "";

    let date = null;

    if (timestamp?.toDate) {

        date = timestamp.toDate();

    } else if (
        timestamp?.seconds
    ) {

        date =
            new Date(
                timestamp.seconds * 1000
            );

    }

    if (!date) return "";

    return date.toLocaleTimeString(
        "ar-EG",
        {
            hour: "2-digit",
            minute: "2-digit"
        }
    );
}


function scrollMessages() {

    if (!messages) return;

    requestAnimationFrame(() => {

        messages.scrollTop =
            messages.scrollHeight;

    });
}


function closeAllPopups() {

    attachmentMenu?.classList.add("hidden");
    emojiPicker?.classList.add("hidden");
    contextMenu?.classList.add("hidden");
}


function isPrivateChat() {

    return (
        currentChatData?.type === "private" &&
        !!currentChatUserId
    );
}


// ============================================================
// AUTH
// ============================================================

onAuthStateChanged(auth, async user => {

    if (!user) {

        window.location.href = "./index.html";
        return;
    }

    currentUser = user;

    try {

        await createOrLoadUser();

        await loadProfile();

        loadChats();

        listenForIncomingCalls();

    } catch (error) {

        console.error(
            "INITIALIZATION ERROR:",
            error
        );

        showToast(
            "حدث خطأ أثناء تحميل الحساب",
            "!"
        );
    }
});


// ============================================================
// USER DOCUMENT
// ============================================================

async function createOrLoadUser() {

    const userRef =
        doc(
            db,
            "users",
            currentUser.uid
        );

    const snap =
        await getDoc(userRef);

    if (!snap.exists()) {

        const name =
            currentUser.displayName ||
            localStorage.getItem(
                "codeMafiaName"
            ) ||
            "User";

        await setDoc(
            userRef,
            {

                uid:
                    currentUser.uid,

                name,

                email:
                    currentUser.email || "",

                photo:
                    currentUser.photoURL ||
                    avatarURL(name),

                bio:
                    "متاح للدردشة",

                createdAt:
                    serverTimestamp(),

                lastSeen:
                    serverTimestamp()

            }
        );

    } else {

        await updateDoc(
            userRef,
            {
                lastSeen:
                    serverTimestamp()
            }
        ).catch(() => {});

    }
}


// ============================================================
// PROFILE
// ============================================================

async function loadProfile() {

    const snap =
        await getDoc(
            doc(
                db,
                "users",
                currentUser.uid
            )
        );

    const data =
        snap.exists()
            ? snap.data()
            : {};

    const name =
        data.name ||
        currentUser.displayName ||
        "User";

    const photo =
        data.photo ||
        currentUser.photoURL ||
        avatarURL(name);

    if (profileName)
        profileName.textContent = name;

    if (profileEmail)
        profileEmail.textContent =
            data.email ||
            currentUser.email ||
            "-";

    if (profileImage)
        profileImage.src = photo;

    if (modalProfileImage)
        modalProfileImage.src = photo;

    if (newNameInput)
        newNameInput.value = name;

    if (profileBioInput)
        profileBioInput.value =
            data.bio || "";

    localStorage.setItem(
        "codeMafiaName",
        name
    );
}


// ============================================================
// PROFILE MODAL
// ============================================================

profileButton?.addEventListener(
    "click",
    () => {

        profileModal?.classList.remove(
            "hidden"
        );

    }
);


closeProfileModal?.addEventListener(
    "click",
    () => {

        profileModal?.classList.add(
            "hidden"
        );

    }
);


profileImageInput?.addEventListener(
    "change",
    () => {

        const file =
            profileImageInput.files?.[0];

        if (!file) return;

        if (
            !file.type.startsWith(
                "image/"
            )
        ) {

            showToast(
                "اختر صورة صحيحة",
                "!"
            );

            profileImageInput.value = "";

            return;
        }

        const url =
            URL.createObjectURL(file);

        if (modalProfileImage)
            modalProfileImage.src = url;
    }
);


// ============================================================
// SAVE PROFILE
// ============================================================

saveProfileButton?.addEventListener(
    "click",
    async () => {

        if (!currentUser) return;

        const name =
            newNameInput?.value.trim() ||
            "";

        const bio =
            profileBioInput?.value.trim() ||
            "";

        if (name.length < 2) {

            showMessage(
                $("profileMessage"),
                "اكتب اسم صحيح.",
                true
            );

            return;
        }

        try {

            saveProfileButton.disabled =
                true;

            saveProfileButton.textContent =
                "جاري الحفظ...";

            let photo =
                profileImage?.src ||
                avatarURL(name);

            const file =
                profileImageInput
                    ?.files?.[0];

            if (file) {

                const fileRef =
                    ref(
                        storage,
                        `profiles/${currentUser.uid}/profile-${Date.now()}`
                    );

                await uploadBytes(
                    fileRef,
                    file
                );

                photo =
                    await getDownloadURL(
                        fileRef
                    );
            }

            await setDoc(
                doc(
                    db,
                    "users",
                    currentUser.uid
                ),
                {

                    uid:
                        currentUser.uid,

                    name,

                    email:
                        currentUser.email || "",

                    photo,

                    bio,

                    updatedAt:
                        serverTimestamp()

                },
                {
                    merge: true
                }
            );

            await updateProfile(
                currentUser,
                {
                    displayName: name,
                    photoURL: photo
                }
            );

            if (profileName)
                profileName.textContent =
                    name;

            if (profileImage)
                profileImage.src =
                    photo;

            if (modalProfileImage)
                modalProfileImage.src =
                    photo;

            localStorage.setItem(
                "codeMafiaName",
                name
            );

            profileModal?.classList.add(
                "hidden"
            );

            showToast(
                "تم حفظ الملف الشخصي",
                "✓"
            );

        } catch (error) {

            console.error(
                "SAVE PROFILE:",
                error
            );

            showMessage(
                $("profileMessage"),
                "فشل حفظ البيانات.",
                true
            );

        } finally {

            saveProfileButton.disabled =
                false;

            saveProfileButton.textContent =
                "حفظ التغييرات";
        }
    }
);


// ============================================================
// LOGOUT
// ============================================================

logoutButton?.addEventListener(
    "click",
    async () => {

        try {

            await signOut(auth);

            window.location.href =
                "./index.html";

        } catch (error) {

            console.error(
                "LOGOUT:",
                error
            );

        }
    }
);


// ============================================================
// LOAD CHATS
// ============================================================

function loadChats() {

    if (unsubscribeChats)
        unsubscribeChats();

    const q =
        query(
            collection(db, "chats"),
            where(
                "members",
                "array-contains",
                currentUser.uid
            ),
            orderBy(
                "updatedAt",
                "desc"
            )
        );

    unsubscribeChats =
        onSnapshot(
            q,
            snapshot => {

                renderChats(snapshot);

            },
            error => {

                console.error(
                    "CHAT LIST:",
                    error
                );

                if (
                    error.code ===
                    "failed-precondition"
                ) {

                    showToast(
                        "Firebase يحتاج Index للمحادثات",
                        "!"
                    );
                }
            }
        );
}


// ============================================================
// RENDER CHAT LIST
// ============================================================

function renderChats(snapshot) {

    if (!chatList) return;

    chatList.innerHTML = "";

    if (snapshot.empty) {

        chatList.innerHTML = `
            <div class="empty-chats">
                <div class="empty-chat-icon">💬</div>
                <h3>لا توجد محادثات</h3>
                <p>ابدأ محادثة جديدة مع أحد أصدقائك</p>
                <button type="button" id="emptyStartChatButton">
                    + بدء محادثة
                </button>
            </div>
        `;

        $("emptyStartChatButton")
            ?.addEventListener(
                "click",
                openNewChat
            );

        return;
    }

    snapshot.forEach(
        chatSnap => {

            renderChatItem(
                chatSnap.id,
                chatSnap.data()
            );

        }
    );

    applyChatSearch();
}


// ============================================================
// CHAT ITEM
// ============================================================

function renderChatItem(
    chatId,
    chat
) {

    const isGroup =
        chat.type === "group";

    let name = "محادثة";
    let photo = avatarURL(name);
    let otherId = null;

    if (isGroup) {

        name =
            chat.name ||
            "مجموعة";

        photo =
            chat.photo ||
            avatarURL(name);

    } else {

        otherId =
            chat.members?.find(
                id =>
                    id !== currentUser.uid
            );

        name =
            chat.memberNames?.[otherId] ||
            "User";

        photo =
            chat.memberPhotos?.[otherId] ||
            avatarURL(name);
    }

    const item =
        document.createElement("button");

    item.type = "button";

    item.className =
        "chat-item";

    item.dataset.name =
        name.toLowerCase();

    item.dataset.group =
        isGroup ? "true" : "false";

    const img =
        document.createElement("img");

    img.src = photo;
    img.alt = "";
    img.loading = "lazy";

    const info =
        document.createElement("div");

    info.className =
        "chat-item-info";

    const strong =
        document.createElement("strong");

    strong.textContent =
        name;

    const span =
        document.createElement("span");

    span.textContent =
        chat.lastMessage || "";

    info.appendChild(strong);
    info.appendChild(span);

    item.appendChild(img);
    item.appendChild(info);

    if (chat.unread) {

        const badge =
            document.createElement("b");

        badge.className =
            "unread-badge";

        badge.textContent =
            chat.unread;

        item.appendChild(badge);
    }

    item.addEventListener(
        "click",
        () => {

            openChat(
                chatId,
                chat,
                otherId
            );

        }
    );

    item.addEventListener(
        "contextmenu",
        event => {

            event.preventDefault();

            openContextMenu(
                event.clientX,
                event.clientY,
                chatId
            );

        }
    );

    chatList.appendChild(item);
}


// ============================================================
// OPEN CHAT
// ============================================================

function openChat(
    chatId,
    chat,
    otherId = null
) {

    currentChatId =
        chatId;

    currentChatData =
        chat;

    currentChatUserId =
        otherId;

    chatEmptyState?.classList.add(
        "hidden"
    );

    activeChat?.classList.remove(
        "hidden"
    );

    const isGroup =
        chat.type === "group";

    let name;
    let photo;

    if (isGroup) {

        name =
            chat.name ||
            "مجموعة";

        photo =
            chat.photo ||
            avatarURL(name);

        if (chatStatus)
            chatStatus.textContent =
                `${chat.members?.length || 0} أعضاء`;

        chatOnlineDot?.classList.add(
            "hidden"
        );

    } else {

        name =
            chat.memberNames?.[otherId] ||
            "User";

        photo =
            chat.memberPhotos?.[otherId] ||
            avatarURL(name);

        if (chatStatus)
            chatStatus.textContent =
                "محادثة خاصة";

        chatOnlineDot?.classList.remove(
            "hidden"
        );
    }

    if (chatTitle)
        chatTitle.textContent =
            name;

    if (chatAvatar)
        chatAvatar.src =
            photo;

    if (callAvatar)
        callAvatar.src =
            photo;

    if (callUserName)
        callUserName.textContent =
            name;

    subscribeToMessages();

    if (
        window.innerWidth <= 800
    ) {

        $("sidebar")?.classList.add(
            "mobile-hidden"
        );
    }
}


// ============================================================
// MOBILE BACK
// ============================================================

backToChatsButton?.addEventListener(
    "click",
    () => {

        $("sidebar")?.classList.remove(
            "mobile-hidden"
        );

        activeChat?.classList.add(
            "hidden"
        );

        chatEmptyState?.classList.remove(
            "hidden"
        );

        currentChatId = null;
        currentChatData = null;
        currentChatUserId = null;

        unsubscribeMessages?.();
        unsubscribeMessages = null;

    }
);


// ============================================================
// MESSAGES
// ============================================================

function subscribeToMessages() {

    if (unsubscribeMessages)
        unsubscribeMessages();

    if (!currentChatId || !messages)
        return;

    messages.innerHTML = "";

    const q =
        query(
            collection(
                db,
                "chats",
                currentChatId,
                "messages"
            ),
            orderBy(
                "createdAt",
                "asc"
            )
        );

    unsubscribeMessages =
        onSnapshot(
            q,
            snapshot => {

                messages.innerHTML = "";

                snapshot.forEach(
                    messageSnap => {

                        renderMessage(
                            messageSnap.id,
                            messageSnap.data()
                        );

                    }
                );

                scrollMessages();

            },
            error => {

                console.error(
                    "MESSAGES:",
                    error
                );

            }
        );
}


// ============================================================
// RENDER MESSAGE
// ============================================================

function renderMessage(
    id,
    data
) {

    if (!messages) return;

    const mine =
        data.senderId ===
        currentUser.uid;

    const element =
        document.createElement("div");

    element.className =
        mine
            ? "message mine"
            : "message other";

    element.dataset.message =
        (
            data.text ||
            ""
        ).toLowerCase();

    const bubble =
        document.createElement("div");

    bubble.className =
        "message-bubble";

    if (data.type === "image") {

        const url =
            safeURL(data.url);

        if (url) {

            const image =
                document.createElement("img");

            image.src = url;
            image.className =
                "message-image";
            image.alt = "صورة";
            image.loading = "lazy";

            bubble.appendChild(image);
        }

    } else if (
        data.type === "audio"
    ) {

        const url =
            safeURL(data.url);

        if (url) {

            const audio =
                document.createElement("audio");

            audio.controls = true;
            audio.preload = "metadata";
            audio.src = url;

            bubble.appendChild(audio);
        }

    } else if (
        data.type === "system"
    ) {

        const text =
            document.createElement("div");

        text.className =
            "message-text system-message";

        text.textContent =
            data.text || "";

        bubble.appendChild(text);

    } else {

        const text =
            document.createElement("div");

        text.className =
            "message-text";

        text.textContent =
            data.text || "";

        bubble.appendChild(text);
    }

    const time =
        document.createElement("small");

    time.textContent =
        formatTime(data.createdAt) +
        (
            mine
                ? " ✓✓"
                : ""
        );

    bubble.appendChild(time);

    element.appendChild(bubble);

    messages.appendChild(element);
}


// ============================================================
// SEND MESSAGE
// ============================================================

sendButton?.addEventListener(
    "click",
    sendMessage
);


messageInput?.addEventListener(
    "keydown",
    event => {

        if (
            event.key === "Enter" &&
            !event.shiftKey
        ) {

            event.preventDefault();

            sendMessage();
        }
    }
);


messageInput?.addEventListener(
    "input",
    () => {

        messageInput.style.height =
            "auto";

        messageInput.style.height =
            Math.min(
                messageInput.scrollHeight,
                140
            ) + "px";
    }
);


async function sendMessage() {

    if (!currentChatId) {

        showToast(
            "اختار محادثة أولاً",
            "!"
        );

        return;
    }

    const text =
        messageInput?.value.trim() ||
        "";

    if (!text) return;

    try {

        messageInput.value = "";

        messageInput.style.height =
            "auto";

        const senderName =
            profileName?.textContent ||
            currentUser.displayName ||
            "User";

        await addDoc(
            collection(
                db,
                "chats",
                currentChatId,
                "messages"
            ),
            {

                senderId:
                    currentUser.uid,

                senderName,

                text,

                type:
                    "text",

                createdAt:
                    serverTimestamp()

            }
        );

        await updateDoc(
            doc(
                db,
                "chats",
                currentChatId
            ),
            {

                lastMessage:
                    text.length > 100
                        ? text.slice(0, 100) + "..."
                        : text,

                updatedAt:
                    serverTimestamp()

            }
        );

    } catch (error) {

        console.error(
            "SEND MESSAGE:",
            error
        );

        messageInput.value =
            text;

        showToast(
            "فشل إرسال الرسالة",
            "!"
        );
    }
}


// ============================================================
// NEW PRIVATE CHAT
// ============================================================

newChatButton?.addEventListener(
    "click",
    openNewChat
);


startChatButton?.addEventListener(
    "click",
    openNewChat
);


function openNewChat() {

    newChatModal?.classList.remove(
        "hidden"
    );

    if (newChatEmail)
        newChatEmail.value = "";

    userSearchResult?.classList.add(
        "hidden"
    );

    showMessage(
        newChatMessage,
        ""
    );

    newChatEmail?.focus();
}


closeNewChatModal?.addEventListener(
    "click",
    () => {

        newChatModal?.classList.add(
            "hidden"
        );

    }
);


// ============================================================
// FIND USER
// ============================================================

newChatEmail?.addEventListener(
    "input",
    debounce(
        searchUser,
        500
    )
);


async function searchUser() {

    const email =
        newChatEmail?.value
            .trim()
            .toLowerCase() ||
        "";

    if (!email) {

        userSearchResult?.classList.add(
            "hidden"
        );

        showMessage(
            newChatMessage,
            ""
        );

        return;
    }

    try {

        const q =
            query(
                collection(db, "users"),
                where(
                    "email",
                    "==",
                    email
                ),
                limit(1)
            );

        const snapshot =
            await getDocs(q);

        if (snapshot.empty) {

            userSearchResult?.classList.add(
                "hidden"
            );

            showMessage(
                newChatMessage,
                "لم يتم العثور على مستخدم.",
                true
            );

            return;
        }

        const userSnap =
            snapshot.docs[0];

        const user =
            userSnap.data();

        if (
            user.uid ===
            currentUser.uid
        ) {

            userSearchResult?.classList.add(
                "hidden"
            );

            showMessage(
                newChatMessage,
                "لا يمكنك بدء محادثة مع نفسك.",
                true
            );

            return;
        }

        if (resultAvatar)
            resultAvatar.src =
                user.photo ||
                avatarURL(user.name);

        if (resultName)
            resultName.textContent =
                user.name ||
                "User";

        if (resultEmail)
            resultEmail.textContent =
                user.email ||
                email;

        if (startPrivateChatButton)
            startPrivateChatButton.dataset.uid =
                user.uid;

        userSearchResult?.classList.remove(
            "hidden"
        );

        showMessage(
            newChatMessage,
            ""
        );

    } catch (error) {

        console.error(
            "SEARCH USER:",
            error
        );

        showMessage(
            newChatMessage,
            "حدث خطأ أثناء البحث.",
            true
        );
    }
}


// ============================================================
// CREATE / OPEN PRIVATE CHAT
// ============================================================

startPrivateChatButton?.addEventListener(
    "click",
    async () => {

        const otherUid =
            startPrivateChatButton.dataset.uid;

        if (!otherUid) return;

        try {

            const existing =
                await findPrivateChat(
                    otherUid
                );

            if (existing) {

                newChatModal?.classList.add(
                    "hidden"
                );

                openChat(
                    existing.id,
                    existing.data,
                    otherUid
                );

                return;
            }

            const otherSnap =
                await getDoc(
                    doc(
                        db,
                        "users",
                        otherUid
                    )
                );

            if (!otherSnap.exists()) {

                showMessage(
                    newChatMessage,
                    "المستخدم لم يعد موجودًا.",
                    true
                );

                return;
            }

            const other =
                otherSnap.data();

            const mySnap =
                await getDoc(
                    doc(
                        db,
                        "users",
                        currentUser.uid
                    )
                );

            const me =
                mySnap.exists()
                    ? mySnap.data()
                    : {};

            const myName =
                me.name ||
                currentUser.displayName ||
                "User";

            const myPhoto =
                me.photo ||
                currentUser.photoURL ||
                avatarURL(myName);

            const chatRef =
                await addDoc(
                    collection(db, "chats"),
                    {

                        type:
                            "private",

                        members: [
                            currentUser.uid,
                            otherUid
                        ],

                        memberNames: {

                            [currentUser.uid]:
                                myName,

                            [otherUid]:
                                other.name ||
                                "User"

                        },

                        memberPhotos: {

                            [currentUser.uid]:
                                myPhoto,

                            [otherUid]:
                                other.photo ||
                                avatarURL(
                                    other.name
                                )

                        },

                        lastMessage:
                            "",

                        unread: 0,

                        updatedAt:
                            serverTimestamp(),

                        createdAt:
                            serverTimestamp()
                    }
                );

            newChatModal?.classList.add(
                "hidden"
            );

            openChat(
                chatRef.id,
                {

                    type:
                        "private",

                    members: [
                        currentUser.uid,
                        otherUid
                    ],

                    memberNames: {

                        [currentUser.uid]:
                            myName,

                        [otherUid]:
                            other.name ||
                            "User"

                    },

                    memberPhotos: {

                        [currentUser.uid]:
                            myPhoto,

                        [otherUid]:
                            other.photo ||
                            avatarURL(
                                other.name
                            )

                    }

                },
                otherUid
            );

            showToast(
                "تم إنشاء المحادثة",
                "✓"
            );

        } catch (error) {

            console.error(
                "CREATE CHAT:",
                error
            );

            showMessage(
                newChatMessage,
                "فشل إنشاء المحادثة.",
                true
            );
        }
    }
);


async function findPrivateChat(
    otherUid
) {

    const q =
        query(
            collection(db, "chats"),
            where(
                "members",
                "array-contains",
                currentUser.uid
            )
        );

    const snapshot =
        await getDocs(q);

    for (
        const chatSnap of snapshot.docs
    ) {

        const data =
            chatSnap.data();

        if (
            data.type === "private" &&
            Array.isArray(data.members) &&
            data.members.length === 2 &&
            data.members.includes(
                otherUid
            )
        ) {

            return {

                id:
                    chatSnap.id,

                data

            };
        }
    }

    return null;
}


// ============================================================
// GROUPS
// ============================================================

$("sidebarMenuButton")?.addEventListener(
    "click",
    () => {

        selectedGroupMembers = [];

        renderSelectedMembers();

        groupNameInput.value = "";
        groupMemberInput.value = "";

        groupModal?.classList.remove(
            "hidden"
        );

    }
);


$("chatMenuButton")?.addEventListener(
    "click",
    event => {

        if (!currentChatId) return;

        openContextMenu(
            event.clientX ||
                window.innerWidth / 2,
            event.clientY ||
                100,
            currentChatId
        );
    }
);


closeGroupModal?.addEventListener(
    "click",
    () => {

        groupModal?.classList.add(
            "hidden"
        );

    }
);


addGroupMemberButton?.addEventListener(
    "click",
    addGroupMember
);


groupMemberInput?.addEventListener(
    "keydown",
    event => {

        if (
            event.key === "Enter"
        ) {

            event.preventDefault();

            addGroupMember();
        }
    }
);


async function addGroupMember() {

    const email =
        groupMemberInput?.value
            .trim()
            .toLowerCase() ||
        "";

    if (!email) return;

    try {

        const q =
            query(
                collection(db, "users"),
                where(
                    "email",
                    "==",
                    email
                ),
                limit(1)
            );

        const snapshot =
            await getDocs(q);

        if (snapshot.empty) {

            showMessage(
                groupMessage,
                "المستخدم غير موجود.",
                true
            );

            return;
        }

        const snap =
            snapshot.docs[0];

        const user =
            snap.data();

        if (
            user.uid ===
            currentUser.uid
        ) {

            showMessage(
                groupMessage,
                "أنت مضاف بالفعل.",
                true
            );

            return;
        }

        if (
            selectedGroupMembers.some(
                member =>
                    member.uid ===
                    user.uid
            )
        ) {

            showMessage(
                groupMessage,
                "هذا العضو مضاف بالفعل.",
                true
            );

            return;
        }

        selectedGroupMembers.push({

            uid:
                user.uid,

            name:
                user.name ||
                "User",

            email:
                user.email ||
                email,

            photo:
                user.photo ||
                avatarURL(user.name)

        });

        groupMemberInput.value = "";

        renderSelectedMembers();

        showMessage(
            groupMessage,
            "تمت إضافة العضو."
        );

    } catch (error) {

        console.error(
            "ADD GROUP MEMBER:",
            error
        );

        showMessage(
            groupMessage,
            "حدث خطأ.",
            true
        );
    }
}


function renderSelectedMembers() {

    if (!selectedMembers)
        return;

    selectedMembers.innerHTML = "";

    selectedGroupMembers.forEach(
        member => {

            const chip =
                document.createElement("div");

            chip.className =
                "member-chip";

            const img =
                document.createElement("img");

            img.src =
                member.photo ||
                avatarURL(member.name);

            img.alt = "";

            const span =
                document.createElement("span");

            span.textContent =
                member.name;

            const remove =
                document.createElement("button");

            remove.type = "button";
            remove.textContent = "×";

            remove.addEventListener(
                "click",
                () => {

                    selectedGroupMembers =
                        selectedGroupMembers.filter(
                            m =>
                                m.uid !==
                                member.uid
                        );

                    renderSelectedMembers();

                }
            );

            chip.appendChild(img);
            chip.appendChild(span);
            chip.appendChild(remove);

            selectedMembers.appendChild(
                chip
            );
        }
    );
}


// ============================================================
// CREATE GROUP
// ============================================================

createGroupButton?.addEventListener(
    "click",
    createGroup
);


async function createGroup() {

    const name =
        groupNameInput?.value.trim() ||
        "";

    if (name.length < 2) {

        showMessage(
            groupMessage,
            "اكتب اسم المجموعة.",
            true
        );

        return;
    }

    if (
        !selectedGroupMembers.length
    ) {

        showMessage(
            groupMessage,
            "أضف عضوًا واحدًا على الأقل.",
            true
        );

        return;
    }

    try {

        createGroupButton.disabled =
            true;

        createGroupButton.textContent =
            "جاري الإنشاء...";

        const meSnap =
            await getDoc(
                doc(
                    db,
                    "users",
                    currentUser.uid
                )
            );

        const me =
            meSnap.exists()
                ? meSnap.data()
                : {};

        const myName =
            me.name ||
            currentUser.displayName ||
            "User";

        const myPhoto =
            me.photo ||
            currentUser.photoURL ||
            avatarURL(myName);

        const members = [
            currentUser.uid,
            ...selectedGroupMembers.map(
                member =>
                    member.uid
            )
        ];

        const memberNames = {

            [currentUser.uid]:
                myName

        };

        const memberPhotos = {

            [currentUser.uid]:
                myPhoto

        };

        selectedGroupMembers.forEach(
            member => {

                memberNames[member.uid] =
                    member.name;

                memberPhotos[member.uid] =
                    member.photo;

            }
        );

        const groupRef =
            await addDoc(
                collection(db, "chats"),
                {

                    type:
                        "group",

                    name,

                    photo:
                        avatarURL(name),

                    members,

                    memberNames,

                    memberPhotos,

                    lastMessage:
                        `تم إنشاء المجموعة`,

                    unread: 0,

                    updatedAt:
                        serverTimestamp(),

                    createdAt:
                        serverTimestamp()

                }
            );

        await addDoc(
            collection(
                db,
                "chats",
                groupRef.id,
                "messages"
            ),
            {

                senderId:
                    currentUser.uid,

                senderName:
                    myName,

                text:
                    `تم إنشاء مجموعة "${name}"`,

                type:
                    "system",

                createdAt:
                    serverTimestamp()

            }
        );

        groupNameInput.value = "";
        groupMemberInput.value = "";

        selectedGroupMembers = [];

        renderSelectedMembers();

        groupModal?.classList.add(
            "hidden"
        );

        showToast(
            "تم إنشاء المجموعة",
            "👥"
        );

    } catch (error) {

        console.error(
            "CREATE GROUP:",
            error
        );

        showMessage(
            groupMessage,
            "فشل إنشاء المجموعة.",
            true
        );

    } finally {

        createGroupButton.disabled =
            false;

        createGroupButton.textContent =
            "إنشاء المجموعة";
    }
}


// ============================================================
// ATTACHMENT MENU
// ============================================================

attachmentButton?.addEventListener(
    "click",
    event => {

        event.stopPropagation();

        attachmentMenu?.classList.toggle(
            "hidden"
        );

    }
);


imageButton?.addEventListener(
    "click",
    () => {

        if (!currentChatId) {

            showToast(
                "اختار محادثة أولاً",
                "!"
            );

            return;
        }

        if (imageInput) {

            imageInput.removeAttribute(
                "capture"
            );

            imageInput.click();
        }

        attachmentMenu?.classList.add(
            "hidden"
        );

    }
);


cameraButton?.addEventListener(
    "click",
    () => {

        if (!currentChatId) {

            showToast(
                "اختار محادثة أولاً",
                "!"
            );

            return;
        }

        attachmentMenu?.classList.add(
            "hidden"
        );

        if (imageInput) {

            imageInput.setAttribute(
                "capture",
                "environment"
            );

            imageInput.click();
        }
    }
);


// ============================================================
// IMAGE PREVIEW
// ============================================================

imageInput?.addEventListener(
    "change",
    () => {

        const file =
            imageInput.files?.[0];

        if (!file) return;

        if (
            !file.type.startsWith(
                "image/"
            )
        ) {

            showToast(
                "الملف ليس صورة",
                "!"
            );

            imageInput.value = "";

            return;
        }

        pendingImageFile =
            file;

        if (previewImage)
            previewImage.src =
                URL.createObjectURL(file);

        if (previewFileName)
            previewFileName.textContent =
                file.name;

        attachmentPreview?.classList.remove(
            "hidden"
        );
    }
);


cancelAttachment?.addEventListener(
    "click",
    () => {

        pendingImageFile = null;

        if (imageInput)
            imageInput.value = "";

        attachmentPreview?.classList.add(
            "hidden"
        );
    }
);


// ============================================================
// SEND IMAGE
// ============================================================

async function sendImage(file) {

    if (!currentChatId || !file)
        return;

    try {

        if (imageButton)
            imageButton.disabled = true;

        showToast(
            "جاري رفع الصورة...",
            "↑"
        );

        const extension =
            file.name.includes(".")
                ? file.name
                    .split(".")
                    .pop()
                    .toLowerCase()
                : "jpg";

        const fileRef =
            ref(
                storage,
                `chatImages/${currentChatId}/${currentUser.uid}-${Date.now()}.${extension}`
            );

        await uploadBytes(
            fileRef,
            file
        );

        const url =
            await getDownloadURL(
                fileRef
            );

        await addDoc(
            collection(
                db,
                "chats",
                currentChatId,
                "messages"
            ),
            {

                senderId:
                    currentUser.uid,

                senderName:
                    profileName?.textContent ||
                    "User",

                type:
                    "image",

                url,

                fileName:
                    file.name,

                createdAt:
                    serverTimestamp()

            }
        );

        await updateDoc(
            doc(
                db,
                "chats",
                currentChatId
            ),
            {

                lastMessage:
                    "📷 صورة",

                updatedAt:
                    serverTimestamp()

            }
        );

        showToast(
            "تم إرسال الصورة",
            "✓"
        );

    } catch (error) {

        console.error(
            "SEND IMAGE:",
            error
        );

        showToast(
            "فشل إرسال الصورة",
            "!"
        );

    } finally {

        if (imageButton)
            imageButton.disabled = false;

        pendingImageFile = null;

        if (imageInput)
            imageInput.value = "";

        attachmentPreview?.classList.add(
            "hidden"
        );
    }
}


// ============================================================
// SEND PENDING IMAGE
// ============================================================

attachmentPreview?.addEventListener(
    "click",
    event => {

        const target =
            event.target;

        if (
            target?.id ===
            "sendAttachment"
        ) {

            if (pendingImageFile)
                sendImage(
                    pendingImageFile
                );
        }
    }
);


// Some HTML designs may use a dedicated button.
$("sendAttachment")?.addEventListener(
    "click",
    () => {

        if (pendingImageFile)
            sendImage(
                pendingImageFile
            );
    }
);


// ============================================================
// VOICE RECORDING
// ============================================================

voiceButton?.addEventListener(
    "click",
    async () => {

        if (recording) {

            stopRecording();

        } else {

            await startRecording();

        }
    }
);


async function startRecording() {

    if (!currentChatId) {

        showToast(
            "اختار محادثة أولاً",
            "!"
        );

        return;
    }

    if (
        !navigator.mediaDevices?.getUserMedia
    ) {

        showToast(
            "المتصفح لا يدعم التسجيل الصوتي",
            "!"
        );

        return;
    }

    try {

        recordingStream =
            await navigator.mediaDevices
                .getUserMedia({
                    audio: true
                });

        audioChunks = [];

        const mimeTypes = [
            "audio/webm;codecs=opus",
            "audio/webm",
            "audio/ogg;codecs=opus"
        ];

        const supportedType =
            mimeTypes.find(
                type =>
                    MediaRecorder.isTypeSupported(
                        type
                    )
            );

        mediaRecorder =
            supportedType
                ? new MediaRecorder(
                    recordingStream,
                    {
                        mimeType:
                            supportedType
                    }
                )
                : new MediaRecorder(
                    recordingStream
                );

        mediaRecorder.ondataavailable =
            event => {

                if (
                    event.data?.size > 0
                ) {

                    audioChunks.push(
                        event.data
                    );
                }
            };

        mediaRecorder.onerror =
            event => {

                console.error(
                    "RECORDER ERROR:",
                    event
                );

                showToast(
                    "حدث خطأ في التسجيل",
                    "!"
                );
            };

        mediaRecorder.onstop =
            async () => {

                const mime =
                    mediaRecorder.mimeType ||
                    "audio/webm";

                const blob =
                    new Blob(
                        audioChunks,
                        {
                            type: mime
                        }
                    );

                recordingStream
                    ?.getTracks()
                    .forEach(
                        track =>
                            track.stop()
                    );

                recordingStream = null;

                if (blob.size > 0)
                    await uploadVoice(blob);
            };

        mediaRecorder.start(250);

        recording = true;

        voiceButton.textContent =
            "⏹️";

        voiceButton.classList.add(
            "recording"
        );

        showToast(
            "جاري التسجيل...",
            "🎙️"
        );

    } catch (error) {

        console.error(
            "START RECORDING:",
            error
        );

        recording = false;

        recordingStream
            ?.getTracks()
            .forEach(
                track =>
                    track.stop()
            );

        recordingStream = null;

        showToast(
            "اسمح للموقع باستخدام الميكروفون",
            "!"
        );
    }
}


function stopRecording() {

    if (
        mediaRecorder &&
        recording
    ) {

        mediaRecorder.stop();

        recording = false;

        voiceButton.textContent =
            "🎙️";

        voiceButton.classList.remove(
            "recording"
        );
    }
}


async function uploadVoice(blob) {

    if (!currentChatId)
        return;

    try {

        showToast(
            "جاري رفع التسجيل...",
            "↑"
        );

        const fileRef =
            ref(
                storage,
                `voice/${currentChatId}/${currentUser.uid}-${Date.now()}.webm`
            );

        await uploadBytes(
            fileRef,
            blob
        );

        const url =
            await getDownloadURL(
                fileRef
            );

        await addDoc(
            collection(
                db,
                "chats",
                currentChatId,
                "messages"
            ),
            {

                senderId:
                    currentUser.uid,

                senderName:
                    profileName?.textContent ||
                    "User",

                type:
                    "audio",

                url,

                createdAt:
                    serverTimestamp()

            }
        );

        await updateDoc(
            doc(
                db,
                "chats",
                currentChatId
            ),
            {

                lastMessage:
                    "🎙️ رسالة صوتية",

                updatedAt:
                    serverTimestamp()

            }
        );

        showToast(
            "تم إرسال الرسالة الصوتية",
            "✓"
        );

    } catch (error) {

        console.error(
            "UPLOAD VOICE:",
            error
        );

        showToast(
            "فشل إرسال التسجيل",
            "!"
        );
    }
}


// ============================================================
// EMOJI PICKER
// ============================================================

function renderEmojis(category) {

    if (!emojiGrid) return;

    emojiGrid.innerHTML = "";

    const list =
        emojiData[category] ||
        emojiData.smileys;

    list.forEach(
        emoji => {

            const button =
                document.createElement("button");

            button.type = "button";

            button.textContent =
                emoji;

            button.addEventListener(
                "click",
                () => {

                    insertEmoji(emoji);

                }
            );

            emojiGrid.appendChild(
                button
            );
        }
    );
}


renderEmojis(
    selectedEmojiCategory
);


emojiButton?.addEventListener(
    "click",
    event => {

        event.stopPropagation();

        emojiPicker?.classList.toggle(
            "hidden"
        );

        renderEmojis(
            selectedEmojiCategory
        );
    }
);


closeEmojiButton?.addEventListener(
    "click",
    () => {

        emojiPicker?.classList.add(
            "hidden"
        );

    }
);


emojiCategories?.querySelectorAll(
    ".emoji-category"
).forEach(
    button => {

        button.addEventListener(
            "click",
            () => {

                selectedEmojiCategory =
                    button.dataset.category;

                emojiCategories
                    .querySelectorAll(
                        ".emoji-category"
                    )
                    .forEach(
                        b =>
                            b.classList.remove(
                                "active"
                            )
                    );

                button.classList.add(
                    "active"
                );

                renderEmojis(
                    selectedEmojiCategory
                );

            }
        );
    }
);


function insertEmoji(emoji) {

    if (!messageInput) return;

    const start =
        messageInput.selectionStart ??
        messageInput.value.length;

    const end =
        messageInput.selectionEnd ??
        messageInput.value.length;

    const text =
        messageInput.value;

    messageInput.value =
        text.slice(0, start) +
        emoji +
        text.slice(end);

    messageInput.focus();

    const position =
        start +
        emoji.length;

    messageInput.setSelectionRange(
        position,
        position
    );
}


// ============================================================
// CHAT SEARCH
// ============================================================

chatSearchButton?.addEventListener(
    "click",
    () => {

        chatSearch?.classList.toggle(
            "hidden"
        );

        chatSearchInput?.focus();

    }
);


closeChatSearch?.addEventListener(
    "click",
    () => {

        chatSearch?.classList.add(
            "hidden"
        );

        if (chatSearchInput)
            chatSearchInput.value = "";

        filterMessages("");

    }
);


chatSearchInput?.addEventListener(
    "input",
    () => {

        filterMessages(
            chatSearchInput.value
                .trim()
                .toLowerCase()
        );

    }
);


function filterMessages(text) {

    messages
        ?.querySelectorAll(
            ".message"
        )
        .forEach(
            message => {

                const value =
                    message.dataset.message ||
                    "";

                message.style.display =
                    !text ||
                    value.includes(text)
                        ? ""
                        : "none";
            }
        );
}


// ============================================================
// GLOBAL CHAT SEARCH
// ============================================================

searchInput?.addEventListener(
    "input",
    () => {

        currentSearchText =
            searchInput.value
                .trim()
                .toLowerCase();

        clearSearchButton?.classList.toggle(
            "hidden",
            !currentSearchText
        );

        applyChatSearch();

    }
);


clearSearchButton?.addEventListener(
    "click",
    () => {

        if (searchInput)
            searchInput.value = "";

        currentSearchText = "";

        clearSearchButton?.classList.add(
            "hidden"
        );

        applyChatSearch();

    }
);


function applyChatSearch() {

    chatList
        ?.querySelectorAll(
            ".chat-item"
        )
        .forEach(
            item => {

                const name =
                    item.dataset.name ||
                    "";

                item.style.display =
                    !currentSearchText ||
                    name.includes(
                        currentSearchText
                    )
                        ? ""
                        : "none";

            }
        );
}


// ============================================================
// FILTERS
// ============================================================

document
    .querySelectorAll(".filter")
    .forEach(
        filter => {

            filter.addEventListener(
                "click",
                () => {

                    document
                        .querySelectorAll(
                            ".filter"
                        )
                        .forEach(
                            f =>
                                f.classList.remove(
                                    "active"
                                )
                        );

                    filter.classList.add(
                        "active"
                    );

                    const type =
                        filter.dataset.filter;

                    chatList
                        ?.querySelectorAll(
                            ".chat-item"
                        )
                        .forEach(
                            item => {

                                if (
                                    type ===
                                    "all"
                                ) {

                                    item.style.display =
                                        "";

                                    return;
                                }

                                if (
                                    type ===
                                    "groups"
                                ) {

                                    item.style.display =
                                        item.dataset.group ===
                                        "true"
                                            ? ""
                                            : "none";

                                    return;
                                }

                                item.style.display =
                                    "";

                            }
                        );
                }
            );
        }
    );


// ============================================================
// CONTEXT MENU
// ============================================================

function openContextMenu(
    x,
    y,
    chatId
) {

    if (!contextMenu)
        return;

    currentContextChatId =
        chatId;

    contextMenu.classList.remove(
        "hidden"
    );

    const width =
        contextMenu.offsetWidth ||
        220;

    const height =
        contextMenu.offsetHeight ||
        220;

    contextMenu.style.left =
        `${Math.max(
            5,
            Math.min(
                x,
                window.innerWidth -
                width -
                5
            )
        )}px`;

    contextMenu.style.top =
        `${Math.max(
            5,
            Math.min(
                y,
                window.innerHeight -
                height -
                5
            )
        )}px`;
}


document.addEventListener(
    "click",
    event => {

        if (
            !contextMenu?.contains(
                event.target
            )
        ) {

            contextMenu?.classList.add(
                "hidden"
            );
        }

        if (
            !attachmentMenu?.contains(
                event.target
            ) &&
            event.target !==
                attachmentButton
        ) {

            attachmentMenu?.classList.add(
                "hidden"
            );
        }

        if (
            !emojiPicker?.contains(
                event.target
            ) &&
            event.target !==
                emojiButton
        ) {

            emojiPicker?.classList.add(
                "hidden"
            );
        }
    }
);


contextInfo?.addEventListener(
    "click",
    () => {

        if (!currentContextChatId)
            return;

        showToast(
            "المحادثة متصلة في الوقت الحقيقي",
            "ℹ️"
        );

        contextMenu?.classList.add(
            "hidden"
        );
    }
);


contextPin?.addEventListener(
    "click",
    async () => {

        if (!currentContextChatId)
            return;

        try {

            const chatRef =
                doc(
                    db,
                    "chats",
                    currentContextChatId
                );

            const snap =
                await getDoc(chatRef);

            const data =
                snap.exists()
                    ? snap.data()
                    : {};

            const pinned =
                data.pinnedBy?.includes(
                    currentUser.uid
                );

            await updateDoc(
                chatRef,
                {

                    pinnedBy:
                        pinned
                            ? arrayRemove(
                                currentUser.uid
                            )
                            : arrayUnion(
                                currentUser.uid
                            )

                }
            );

            showToast(
                pinned
                    ? "تم إلغاء التثبيت"
                    : "تم تثبيت المحادثة",
                "📌"
            );

        } catch (error) {

            console.error(
                "PIN:",
                error
            );

            showToast(
                "تعذر تغيير التثبيت",
                "!"
            );
        }

        contextMenu?.classList.add(
            "hidden"
        );
    }
);


contextMute?.addEventListener(
    "click",
    async () => {

        if (!currentContextChatId)
            return;

        try {

            const chatRef =
                doc(
                    db,
                    "chats",
                    currentContextChatId
                );

            const snap =
                await getDoc(chatRef);

            const data =
                snap.exists()
                    ? snap.data()
                    : {};

            const muted =
                data.mutedBy?.includes(
                    currentUser.uid
                );

            await updateDoc(
                chatRef,
                {

                    mutedBy:
                        muted
                            ? arrayRemove(
                                currentUser.uid
                            )
                            : arrayUnion(
                                currentUser.uid
                            )

                }
            );

            showToast(
                muted
                    ? "تم تشغيل الإشعارات"
                    : "تم كتم الإشعارات",
                muted
                    ? "🔔"
                    : "🔕"
            );

        } catch (error) {

            console.error(
                "MUTE:",
                error
            );

            showToast(
                "تعذر تغيير الإشعارات",
                "!"
            );
        }

        contextMenu?.classList.add(
            "hidden"
        );
    }
);


contextDelete?.addEventListener(
    "click",
    async () => {

        if (!currentContextChatId)
            return;

        const confirmed =
            confirm(
                "هل تريد حذف المحادثة؟"
            );

        if (!confirmed)
            return;

        try {

            await deleteDoc(
                doc(
                    db,
                    "chats",
                    currentContextChatId
                )
            );

            if (
                currentChatId ===
                currentContextChatId
            ) {

                currentChatId = null;
                currentChatData = null;
                currentChatUserId = null;

                unsubscribeMessages?.();
                unsubscribeMessages = null;

                activeChat?.classList.add(
                    "hidden"
                );

                chatEmptyState?.classList.remove(
                    "hidden"
                );
            }

            showToast(
                "تم حذف المحادثة",
                "✓"
            );

        } catch (error) {

            console.error(
                "DELETE CHAT:",
                error
            );

            showToast(
                "فشل حذف المحادثة",
                "!"
            );
        }

        contextMenu?.classList.add(
            "hidden"
        );
    }
);


// ============================================================
// WEBRTC CALL BUTTONS
// ============================================================

audioCallButton?.addEventListener(
    "click",
    () => {

        startCall(false);

    }
);


videoCallButton?.addEventListener(
    "click",
    () => {

        startCall(true);

    }
);


// ============================================================
// CREATE PEER CONNECTION
// ============================================================

function createPeerConnection() {

    const pc =
        new RTCPeerConnection({

            iceServers: [

                {
                    urls:
                        "stun:stun.l.google.com:19302"
                },

                {
                    urls:
                        "stun:stun1.l.google.com:19302"
                }

            ]

        });

    pc.ontrack =
        event => {

            if (
                event.streams &&
                event.streams[0]
            ) {

                if (remoteVideo)
                    remoteVideo.srcObject =
                        event.streams[0];
            }
        };

    pc.onicecandidate =
        async event => {

            if (
                !event.candidate ||
                !currentCallId
            )
                return;

            try {

                await addDoc(
                    collection(
                        db,
                        "calls",
                        currentCallId,
                        "candidates"
                    ),
                    {

                        candidate:
                            event.candidate.toJSON
                                ? event.candidate.toJSON()
                                : {
                                    candidate:
                                        event.candidate.candidate,
                                    sdpMid:
                                        event.candidate.sdpMid,
                                    sdpMLineIndex:
                                        event.candidate.sdpMLineIndex
                                },

                        senderId:
                            currentUser.uid,

                        createdAt:
                            serverTimestamp()

                    }
                );

            } catch (error) {

                console.error(
                    "ICE CANDIDATE:",
                    error
                );
            }
        };

    pc.onconnectionstatechange =
        () => {

            const state =
                pc.connectionState;

            console.log(
                "WEBRTC STATE:",
                state
            );

            if (
                state ===
                "connected"
            ) {

                if (callStatusText)
                    callStatusText.textContent =
                        "متصل";

                startCallTimer();
            }

            if (
                state === "failed"
            ) {

                showToast(
                    "فشل اتصال المكالمة",
                    "!"
                );

                cleanupCall();
            }

            if (
                state === "closed"
            ) {

                cleanupCall();
            }
        };

    pc.oniceconnectionstatechange =
        () => {

            const state =
                pc.iceConnectionState;

            if (
                state === "failed"
            ) {

                console.warn(
                    "ICE connection failed"
                );
            }
        };

    return pc;
}


// ============================================================
// LISTEN FOR ICE CANDIDATES
// ============================================================

function listenForCandidates(
    callId
) {

    if (callCandidatesUnsubscribe)
        callCandidatesUnsubscribe();

    processedCandidateIds.clear();

    const candidatesRef =
        collection(
            db,
            "calls",
            callId,
            "candidates"
        );

    const q =
        query(
            candidatesRef,
            orderBy(
                "createdAt",
                "asc"
            )
        );

    callCandidatesUnsubscribe =
        onSnapshot(
            q,
            async snapshot => {

                if (!peerConnection)
                    return;

                for (
                    const candidateDoc
                    of snapshot.docChanges()
                ) {

                    if (
                        candidateDoc.type !==
                        "added"
                    )
                        continue;

                    if (
                        processedCandidateIds.has(
                            candidateDoc.doc.id
                        )
                    )
                        continue;

                    const data =
                        candidateDoc.doc.data();

                    if (
                        data.senderId ===
                        currentUser.uid
                    )
                        continue;

                    if (!data.candidate)
                        continue;

                    processedCandidateIds.add(
                        candidateDoc.doc.id
                    );

                    try {

                        await peerConnection
                            .addIceCandidate(
                                new RTCIceCandidate(
                                    data.candidate
                                )
                            );

                    } catch (error) {

                        console.error(
                            "ADD ICE:",
                            error
                        );
                    }
                }
            },
            error => {

                console.error(
                    "ICE LISTENER:",
                    error
                );
            }
        );
}


// ============================================================
// START CALL
// ============================================================

async function startCall(video) {

    if (!currentChatUserId) {

        showToast(
            "المكالمات متاحة للمحادثات الخاصة فقط",
            "!"
        );

        return;
    }

    if (currentCallId) {

        showToast(
            "لديك مكالمة بالفعل",
            "!"
        );

        return;
    }

    if (
        !navigator.mediaDevices?.getUserMedia
    ) {

        showToast(
            "المتصفح لا يدعم المكالمات",
            "!"
        );

        return;
    }

    try {

        currentCallType =
            video
                ? "video"
                : "audio";

        isCaller = true;

        callModal?.classList.remove(
            "hidden"
        );

        if (callUserName)
            callUserName.textContent =
                chatTitle?.textContent ||
                "User";

        if (callAvatar)
            callAvatar.src =
                chatAvatar?.src ||
                avatarURL(
                    chatTitle?.textContent
                );

        if (callStatusText)
            callStatusText.textContent =
                "جاري الاتصال...";

        localStream =
            await navigator.mediaDevices
                .getUserMedia({

                    audio: {
                        echoCancellation: true,
                        noiseSuppression: true,
                        autoGainControl: true
                    },

                    video: video
                        ? {
                            width: {
                                ideal: 1280
                            },
                            height: {
                                ideal: 720
                            },
                            facingMode:
                                "user"
                        }
                        : false

                });

        if (localVideo) {

            localVideo.srcObject =
                localStream;

            localVideo.style.display =
                video
                    ? "block"
                    : "none";

            localVideo.muted = true;

            localVideo.play()
                .catch(() => {});
        }

        peerConnection =
            createPeerConnection();

        localStream
            .getTracks()
            .forEach(
                track => {

                    peerConnection.addTrack(
                        track,
                        localStream
                    );

                }
            );

        const callRef =
            doc(
                collection(
                    db,
                    "calls"
                )
            );

        currentCallId =
            callRef.id;

        const offer =
            await peerConnection
                .createOffer();

        await peerConnection
            .setLocalDescription(
                offer
            );

        await setDoc(
            callRef,
            {

                callerId:
                    currentUser.uid,

                receiverId:
                    currentChatUserId,

                type:
                    currentCallType,

                offer: {

                    type:
                        offer.type,

                    sdp:
                        offer.sdp

                },

                status:
                    "ringing",

                createdAt:
                    serverTimestamp()

            }
        );

        listenToOwnCall(
            currentCallId
        );

        listenForCandidates(
            currentCallId
        );

    } catch (error) {

        console.error(
            "START CALL ERROR:",
            error
        );

        cleanupCall();

        showToast(
            error?.name ===
                "NotAllowedError"
                ? "اسمح بالمايك والكاميرا من إعدادات المتصفح"
                : "تعذر بدء المكالمة",
            "!"
        );
    }
}


// ============================================================
// OWN CALL LISTENER
// ============================================================

function listenToOwnCall(
    callId
) {

    if (unsubscribeCall)
        unsubscribeCall();

    const callRef =
        doc(
            db,
            "calls",
            callId
        );

    unsubscribeCall =
        onSnapshot(
            callRef,
            async snapshot => {

                if (!snapshot.exists()) {

                    cleanupCall();

                    return;
                }

                const data =
                    snapshot.data();

                if (
                    data.answer &&
                    peerConnection &&
                    !peerConnection
                        .currentRemoteDescription
                ) {

                    try {

                        await peerConnection
                            .setRemoteDescription(
                                new RTCSessionDescription(
                                    data.answer
                                )
                            );

                        if (callStatusText)
                            callStatusText.textContent =
                                "متصل";

                        startCallTimer();

                    } catch (error) {

                        console.error(
                            "REMOTE ANSWER:",
                            error
                        );
                    }
                }

                if (
                    data.status ===
                    "rejected"
                ) {

                    showToast(
                        "تم رفض المكالمة",
                        "!"
                    );

                    cleanupCall();
                }

                if (
                    data.status ===
                    "ended"
                ) {

                    cleanupCall();
                }
            },
            error => {

                console.error(
                    "CALL LISTENER:",
                    error
                );
            }
        );
}


// ============================================================
// INCOMING CALL LISTENER
// ============================================================

function listenForIncomingCalls() {

    if (unsubscribeIncomingCalls)
        unsubscribeIncomingCalls();

    const q =
        query(
            collection(db, "calls"),
            where(
                "receiverId",
                "==",
                currentUser.uid
            ),
            where(
                "status",
                "==",
                "ringing"
            ),
            limit(5)
        );

    unsubscribeIncomingCalls =
        onSnapshot(
            q,
            async snapshot => {

                if (snapshot.empty)
                    return;

                const callSnap =
                    snapshot.docs.find(
                        snap =>
                            snap.data()
                                .callerId !==
                            currentUser.uid
                    );

                if (!callSnap)
                    return;

                const data =
                    callSnap.data();

                if (
                    currentCallId ||
                    incomingCallData
                )
                    return;

                incomingCallData = {

                    id:
                        callSnap.id,

                    ...data

                };

                const callerSnap =
                    await getDoc(
                        doc(
                            db,
                            "users",
                            data.callerId
                        )
                    );

                const caller =
                    callerSnap.exists()
                        ? callerSnap.data()
                        : {};

                if (incomingCallAvatar)
                    incomingCallAvatar.src =
                        caller.photo ||
                        avatarURL(
                            caller.name
                        );

                if (incomingCallName)
                    incomingCallName.textContent =
                        caller.name ||
                        "User";

                if (incomingCallType)
                    incomingCallType.textContent =
                        data.type === "video"
                            ? "📹 مكالمة فيديو واردة"
                            : "📞 مكالمة صوتية واردة";

                incomingCall?.classList.remove(
                    "hidden"
                );
            },
            error => {

                console.error(
                    "INCOMING CALLS:",
                    error
                );
            }
        );
}


// ============================================================
// ACCEPT CALL
// ============================================================

acceptCallButton?.addEventListener(
    "click",
    acceptIncomingCall
);


async function acceptIncomingCall() {

    if (!incomingCallData)
        return;

    const data =
        incomingCallData;

    try {

        incomingCall?.classList.add(
            "hidden"
        );

        currentCallId =
            data.id;

        currentCallType =
            data.type;

        isCaller = false;

        callModal?.classList.remove(
            "hidden"
        );

        if (callUserName)
            callUserName.textContent =
                incomingCallName?.textContent ||
                "User";

        if (callAvatar)
            callAvatar.src =
                incomingCallAvatar?.src ||
                avatarURL("User");

        if (callStatusText)
            callStatusText.textContent =
                "جاري الاتصال...";

        const video =
            data.type === "video";

        localStream =
            await navigator.mediaDevices
                .getUserMedia({

                    audio: {
                        echoCancellation: true,
                        noiseSuppression: true,
                        autoGainControl: true
                    },

                    video: video
                        ? {
                            width: {
                                ideal: 1280
                            },
                            height: {
                                ideal: 720
                            },
                            facingMode:
                                "user"
                        }
                        : false

                });

        if (localVideo) {

            localVideo.srcObject =
                localStream;

            localVideo.style.display =
                video
                    ? "block"
                    : "none";

            localVideo.muted = true;

            localVideo.play()
                .catch(() => {});
        }

        peerConnection =
            createPeerConnection();

        localStream
            .getTracks()
            .forEach(
                track => {

                    peerConnection.addTrack(
                        track,
                        localStream
                    );

                }
            );

        await peerConnection
            .setRemoteDescription(
                new RTCSessionDescription(
                    data.offer
                )
            );

        listenForCandidates(
            data.id
        );

        const answer =
            await peerConnection
                .createAnswer();

        await peerConnection
            .setLocalDescription(
                answer
            );

        await updateDoc(
            doc(
                db,
                "calls",
                data.id
            ),
            {

                answer: {

                    type:
                        answer.type,

                    sdp:
                        answer.sdp

                },

                status:
                    "connected"

            }
        );

        listenToOwnCall(
            data.id
        );

        incomingCallData = null;

    } catch (error) {

        console.error(
            "ACCEPT CALL ERROR:",
            error
        );

        try {

            if (data.id) {

                await updateDoc(
                    doc(
                        db,
                        "calls",
                        data.id
                    ),
                    {
                        status:
                            "ended"
                    }
                );
            }

        } catch {}

        cleanupCall();

        showToast(
            error?.name ===
                "NotAllowedError"
                ? "اسمح بالمايك والكاميرا"
                : "تعذر قبول المكالمة",
            "!"
        );
    }
}


// ============================================================
// REJECT CALL
// ============================================================

rejectCallButton?.addEventListener(
    "click",
    rejectIncomingCall
);


async function rejectIncomingCall() {

    if (!incomingCallData)
        return;

    const callId =
        incomingCallData.id;

    try {

        await updateDoc(
            doc(
                db,
                "calls",
                callId
            ),
            {

                status:
                    "rejected",

                endedAt:
                    serverTimestamp()

            }
        );

    } catch (error) {

        console.error(
            "REJECT CALL:",
            error
        );

    }

    incomingCallData = null;

    incomingCall?.classList.add(
        "hidden"
    );
}


// ============================================================
// MUTE CALL
// ============================================================

muteCallButton?.addEventListener(
    "click",
    () => {

        if (!localStream)
            return;

        const tracks =
            localStream.getAudioTracks();

        if (!tracks.length)
            return;

        tracks.forEach(
            track => {

                track.enabled =
                    !track.enabled;

            }
        );

        const muted =
            !tracks[0].enabled;

        muteCallButton.textContent =
            muted
                ? "🔇"
                : "🎙️";
    }
);


// ============================================================
// CAMERA
// ============================================================

cameraCallButton?.addEventListener(
    "click",
    () => {

        if (!localStream)
            return;

        const tracks =
            localStream.getVideoTracks();

        if (!tracks.length) {

            showToast(
                "هذه مكالمة صوتية",
                "!"
            );

            return;
        }

        tracks.forEach(
            track => {

                track.enabled =
                    !track.enabled;

            }
        );

        const off =
            !tracks[0].enabled;

        cameraCallButton.textContent =
            off
                ? "🚫"
                : "📹";
    }
);


// ============================================================
// SPEAKER
// ============================================================

speakerCallButton?.addEventListener(
    "click",
    () => {

        speakerEnabled =
            !speakerEnabled;

        if (remoteVideo)
            remoteVideo.muted =
                !speakerEnabled;

        speakerCallButton.textContent =
            speakerEnabled
                ? "🔊"
                : "🔇";
    }
);


// ============================================================
// END CALL
// ============================================================

endCallButton?.addEventListener(
    "click",
    endCall
);


async function endCall() {

    const callId =
        currentCallId;

    if (callId) {

        try {

            await updateDoc(
                doc(
                    db,
                    "calls",
                    callId
                ),
                {

                    status:
                        "ended",

                    endedAt:
                        serverTimestamp()

                }
            );

        } catch (error) {

            console.error(
                "END CALL:",
                error
            );
        }
    }

    cleanupCall();
}


// ============================================================
// CLEANUP CALL
// ============================================================

function cleanupCall() {

    if (unsubscribeCall) {

        unsubscribeCall();

        unsubscribeCall =
            null;
    }

    if (callCandidatesUnsubscribe) {

        callCandidatesUnsubscribe();

        callCandidatesUnsubscribe =
            null;
    }

    processedCandidateIds.clear();

    if (callTimerInterval) {

        clearInterval(
            callTimerInterval
        );

        callTimerInterval =
            null;
    }

    if (localStream) {

        localStream
            .getTracks()
            .forEach(
                track =>
                    track.stop()
            );

        localStream = null;
    }

    if (peerConnection) {

        peerConnection.ontrack = null;
        peerConnection.onicecandidate = null;
        peerConnection.onconnectionstatechange = null;

        peerConnection.close();

        peerConnection =
            null;
    }

    if (remoteVideo)
        remoteVideo.srcObject = null;

    if (localVideo)
        localVideo.srcObject = null;

    currentCallId =
        null;

    currentCallType =
        null;

    isCaller =
        false;

    callStartTime =
        null;

    if (callTimer) {

        callTimer.classList.add(
            "hidden"
        );

        callTimer.textContent =
            "00:00";
    }

    callModal?.classList.add(
        "hidden"
    );

    incomingCallData = null;

    incomingCall?.classList.add(
        "hidden"
    );
}


// ============================================================
// CALL TIMER
// ============================================================

function startCallTimer() {

    if (!callTimer)
        return;

    if (callStartTime)
        return;

    callStartTime =
        Date.now();

    callTimer.classList.remove(
        "hidden"
    );

    callTimerInterval =
        setInterval(
            () => {

                const seconds =
                    Math.floor(
                        (
                            Date.now() -
                            callStartTime
                        ) / 1000
                    );

                const minutes =
                    Math.floor(
                        seconds / 60
                    );

                const secs =
                    seconds % 60;

                callTimer.textContent =
                    String(minutes)
                        .padStart(
                            2,
                            "0"
                        ) +
                    ":" +
                    String(secs)
                        .padStart(
                            2,
                            "0"
                        );

            },
            1000
        );
}


// ============================================================
// DEBOUNCE
// ============================================================

function debounce(
    callback,
    delay
) {

    let timer;

    return (...args) => {

        clearTimeout(timer);

        timer =
            setTimeout(
                () =>
                    callback(...args),
                delay
            );
    };
}


// ============================================================
// PAGE VISIBILITY
// ============================================================

document.addEventListener(
    "visibilitychange",
    () => {

        if (
            document.visibilityState ===
            "visible"
        ) {

            if (currentUser) {

                updateDoc(
                    doc(
                        db,
                        "users",
                        currentUser.uid
                    ),
                    {
                        lastSeen:
                            serverTimestamp()
                    }
                ).catch(() => {});
            }
        }
    }
);


// ============================================================
// CLEANUP ON PAGE CLOSE
// ============================================================

window.addEventListener(
    "beforeunload",
    () => {

        if (localStream) {

            localStream
                .getTracks()
                .forEach(
                    track =>
                        track.stop()
                );
        }

        if (recordingStream) {

            recordingStream
                .getTracks()
                .forEach(
                    track =>
                        track.stop()
                );
        }

        if (peerConnection) {

            peerConnection.close();

        }
    }
);