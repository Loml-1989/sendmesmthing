const firebaseConfig = {
  apiKey: "AIzaSyCh60mDfJVJcc84hOFgUqVHy5DtgM-878w",
  authDomain: "advant-sendmesmthing.firebaseapp.com",
  databaseURL: "https://advant-sendmesmthing-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "advant-sendmesmthing",
  appId: "1:820080691498:web:24bb4947e86eba57a77653"
};

firebase.initializeApp(firebaseConfig);
const notebook = firebase.database().ref("gifts");

const tree = document.getElementById("tree");
const count = document.getElementById("count");
const hint = document.getElementById("hint");
const hangButton = document.getElementById("hangButton");
const cancelButton = document.getElementById("cancelButton");
 
const writeBox = document.getElementById("writeBox");
const form = document.getElementById("form");
const nameInput = document.getElementById("nameInput");
const messageInput = document.getElementById("messageInput");
const slackInput = document.getElementById("slackInput");
const formCancel = document.getElementById("formCancel");
 
const readBox = document.getElementById("readBox");
const readGift = document.getElementById("readGift");
const readMessage = document.getElementById("readMessage");
const readName = document.getElementById("readName");
const closeButton = document.getElementById("closeButton");

let tapX = 0;
let tapY = 0;
let giftCount = 0;
let placing = false;

function showGift(gift) {
    const image = document.createElement("img");
    image.src = gift.picture;
    image.className = "gift";
    image.style.left = gift.x + "%";
    image.style.top = gift.y + "%";
 
    image.addEventListener("click", function (event) {
        if (placing) return;
        event.stopPropagation();
        readGift.src = gift.picture;
        readMessage.textContent = gift.message;
        readName.textContent = "from " + gift.name;
        readBox.showModal();
    });
 
    tree.appendChild(image);
 
    giftCount = giftCount + 1;
    count.textContent = "gifts: " + giftCount;
}

notebook.on("child_added", function (snapshot) {
    showGift(snapshot.val());
}, function (error) {
    console.error("Failed to load gifts:", error);
});

hangButton.addEventListener("click", function () {
    placing = true;
    tree.classList.add("placing");
    hint.hidden = false;
    hangButton.hidden = true;
    cancelButton.hidden = false;
});
 
function stopPlacing() {
    placing = false;
    tree.classList.remove("placing");
    hint.hidden = true;
    hangButton.hidden = false;
    cancelButton.hidden = true;
}
 
cancelButton.addEventListener("click", stopPlacing);

tree.addEventListener("click", function (event) {
    if (!placing) return;
 
    const box = tree.getBoundingClientRect();
    tapX = Math.round((event.clientX - box.left) / box.width * 100);
    tapY = Math.round((event.clientY - box.top) / box.height * 100);
 
    stopPlacing();
    writeBox.showModal();
});

form.addEventListener("submit", function (event) {
    event.preventDefault();
    const name = nameInput.value.trim();
    const message = messageInput.value.trim();
    if (!name || !message) return;

    const selected = form.querySelector("input[name='ball']:checked");
    if (!selected) return;
    const picture = selected.value;
    const slackId = slackInput.value.trim();

    const giftData = {
        name: name,
        message: message,
        picture: picture,
        x: tapX,
        y: tapY
    };

    if (slackId) {
        giftData.slackId = slackId;
    }

    notebook.push(giftData).catch(function (error) {
        console.error("Failed to save gift:", error);
        alert("Couldn't save your gift: " + error.message);
    });

    messageInput.value = "";
    slackInput.value = "";
    writeBox.close();
});

formCancel.addEventListener("click", function () {
    writeBox.close();
});
 
closeButton.addEventListener("click", function () {
    readBox.close();
});