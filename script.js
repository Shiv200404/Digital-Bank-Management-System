// SECURITY HELPERS

function escapeHTML(str){
  var div = document.createElement("div");
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

function setTextSafe(id, text){
  document.getElementById(id).textContent = text;
}

async function hashValue(value){
  var encoded = new TextEncoder().encode(value);
  var buffer = await crypto.subtle.digest("SHA-256", encoded);
  var arr = Array.from(new Uint8Array(buffer));
  return arr.map(function(b){ return b.toString(16).padStart(2, "0"); }).join("");
}

function validateAmount(amount){
  if(isNaN(amount) || amount <= 0){
    alert("Please enter a valid positive amount");
    return false;
  }
  if(amount > 10000000){
    alert("Amount exceeds maximum transaction limit");
    return false;
  }
  return true;
}

function requireAuth(){
  if(!currentUser){
    alert("Please log in first");
    location.reload();
    return false;
  }
  return true;
}


// USERS STORAGE

let users = JSON.parse(localStorage.getItem("users")) || [];

let currentUser = null;


// TOGGLE LOGIN/REGISTER

function showLogin(){

  document.getElementById("loginBox").classList.remove("hidden");

  document.getElementById("registerBox").classList.add("hidden");

}

function showRegister(){

  document.getElementById("registerBox").classList.remove("hidden");

  document.getElementById("loginBox").classList.add("hidden");

}


// REGISTER USER

async function registerUser(){

  let username =
  document.getElementById("registerUsername").value.trim();

  let password =
  document.getElementById("registerPassword").value;

  let pin =
  document.getElementById("registerPin").value;

  if(!username || username.length < 3){
    return alert("Username must be at least 3 characters");
  }

  if(!password || password.length < 6){
    return alert("Password must be at least 6 characters");
  }

  if(!/^\d{4}$/.test(pin)){
    return alert("PIN must be exactly 4 digits");
  }

  let duplicate = users.find(function(u){
    return u.username === username;
  });

  if(duplicate){
    return alert("Username already taken");
  }

  let user = {

    username: username,
    password: await hashValue(password),
    pin: await hashValue(pin),
    balance: 50000,
    transactions: [],
    accountNumber:
    "NB" + Math.floor(Math.random()*1000000)

  };

  users.push(user);

  localStorage.setItem("users", JSON.stringify(users));

  alert("Registration Successful");

  showLogin();

}


// LOGIN USER

async function loginUser(){

  let username =
  document.getElementById("loginUsername").value.trim();

  let password =
  document.getElementById("loginPassword").value;

  let hashedPassword = await hashValue(password);

  let foundUser = users.find(user =>

    user.username === username &&
    user.password === hashedPassword

  );

  if(foundUser){

    currentUser = foundUser;

    sessionStorage.setItem("loggedInUser", username);

    document.querySelector(".auth-container")
    .classList.add("hidden");

    document.getElementById("dashboard")
    .classList.remove("hidden");

    loadDashboard();

  }
  else{

    alert("Invalid Credentials");

  }

}


// LOAD DASHBOARD

function loadDashboard(){

  setTextSafe("welcomeText",
  "Welcome, " + currentUser.username);

  setTextSafe("profileName",
  currentUser.username);

  setTextSafe("accountNumber",
  currentUser.accountNumber);

  updateUI();

}


// UPDATE UI

function updateUI(){

  setTextSafe("homeBalance",
  "\u20B9" + currentUser.balance);

  setTextSafe("totalTransactions",
  String(currentUser.transactions.length));

  let list =
  document.getElementById("historyList");

  list.innerHTML = "";

  currentUser.transactions.forEach(item => {

    let li =
    document.createElement("li");

    li.textContent = item;

    list.appendChild(li);

  });

  saveUsers();

}


// SAVE USERS

function saveUsers(){

  localStorage.setItem("users", JSON.stringify(users));

}


// VERIFY PIN

async function verifyPin(inputPin){

  let hashed = await hashValue(inputPin);
  return currentUser.pin === hashed;

}


// VIEW BALANCE

async function viewBalance(){

  let pin =
  document.getElementById("balancePin").value;

  if(await verifyPin(pin)){

    setTextSafe("balanceResult",
    "\u20B9" + currentUser.balance);

  }
  else{

    alert("Incorrect PIN");

  }

}


// DEPOSIT

async function depositMoney(){

  let amount =
  Number(document.getElementById("depositAmount").value);

  let pin =
  document.getElementById("depositPin").value;

  if(!validateAmount(amount)) return;

  if(!await verifyPin(pin)){

    return alert("Incorrect PIN");

  }

  currentUser.balance += amount;

  currentUser.transactions.push(
    "Deposited \u20B9" + amount + " on " + new Date().toLocaleString()
  );

  updateUI();

  alert("Money Deposited");

}


// WITHDRAW

async function withdrawMoney(){

  let amount =
  Number(document.getElementById("withdrawAmount").value);

  let pin =
  document.getElementById("withdrawPin").value;

  if(!validateAmount(amount)) return;

  if(!await verifyPin(pin)){

    return alert("Incorrect PIN");

  }

  if(amount > currentUser.balance){

    return alert("Insufficient Balance");

  }

  currentUser.balance -= amount;

  currentUser.transactions.push(
    "Withdrawn \u20B9" + amount + " on " + new Date().toLocaleString()
  );

  updateUI();

  alert("Withdrawal Successful");

}


// TRANSFER

async function transferMoney(){

  let receiver =
  document.getElementById("receiverName").value.trim();

  let amount =
  Number(document.getElementById("transferAmount").value);

  let pin =
  document.getElementById("transferPin").value;

  if(!receiver){
    return alert("Please enter beneficiary name");
  }

  if(!validateAmount(amount)) return;

  if(!await verifyPin(pin)){

    return alert("Incorrect PIN");

  }

  if(amount > currentUser.balance){

    return alert("Insufficient Balance");

  }

  currentUser.balance -= amount;

  currentUser.transactions.push(
    "Transferred \u20B9" + amount + " to " +
    escapeHTML(receiver) + " on " + new Date().toLocaleString()
  );

  updateUI();

  alert("Transfer Successful");

}


// SECTION SWITCH

function showSection(id){

  let sections =
  document.querySelectorAll(".section");

  sections.forEach(section => {

    section.classList.remove("active");

  });

  var el = document.getElementById(id);
  if(el) el.classList.add("active");

}


// LOGOUT

function logout(){

  currentUser = null;

  sessionStorage.clear();

  location.reload();

}
