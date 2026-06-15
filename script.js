// USERS STORAGE

let users;
try {
  users = JSON.parse(localStorage.getItem("users")) || [];
} catch(e) {
  console.error("Corrupted user data in localStorage, resetting.", e);
  users = [];
  localStorage.removeItem("users");
}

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

function registerUser(){

  let username =
  document.getElementById("registerUsername").value.trim();

  let password =
  document.getElementById("registerPassword").value;

  let pin =
  document.getElementById("registerPin").value;

  if(!username || !password){

    return alert("Username and Password are required");

  }

  if(!pin || pin.length !== 4 || !/^\d{4}$/.test(pin)){

    return alert("PIN must be exactly 4 digits");

  }

  if(users.find(u => u.username === username)){

    return alert("Username already exists");

  }

  let user = {

    username: username,
    password: password,
    pin: pin,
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

function loginUser(){

  let username =
  document.getElementById("loginUsername").value.trim();

  let password =
  document.getElementById("loginPassword").value;

  if(!username || !password){

    return alert("Username and Password are required");

  }

  let foundUser = users.find(user =>

    user.username === username &&
    user.password === password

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

  document.getElementById("welcomeText")
  .innerHTML =
  `Welcome, ${currentUser.username}`;

  document.getElementById("profileName")
  .innerHTML =
  currentUser.username;

  document.getElementById("accountNumber")
  .innerHTML =
  currentUser.accountNumber;

  updateUI();

}


// UPDATE UI

function updateUI(){

  document.getElementById("homeBalance")
  .innerHTML =
  `₹${currentUser.balance}`;

  document.getElementById("totalTransactions")
  .innerHTML =
  currentUser.transactions.length;

  let list =
  document.getElementById("historyList");

  list.innerHTML = "";

  currentUser.transactions.forEach(item => {

    let li =
    document.createElement("li");

    li.innerHTML = item;

    list.appendChild(li);

  });

  saveUsers();

}


// SAVE USERS

function saveUsers(){

  localStorage.setItem("users", JSON.stringify(users));

}


// VERIFY PIN

function verifyPin(inputPin){

  return currentUser.pin === inputPin;

}


// VIEW BALANCE

function viewBalance(){

  let pin =
  document.getElementById("balancePin").value;

  if(verifyPin(pin)){

    document.getElementById("balanceResult")
    .innerHTML =
    `₹${currentUser.balance}`;

  }
  else{

    alert("Incorrect PIN");

  }

}


// DEPOSIT

function depositMoney(){

  let amount =
  Number(document.getElementById("depositAmount").value);

  let pin =
  document.getElementById("depositPin").value;

  if(!amount || amount <= 0){

    return alert("Enter a valid amount greater than 0");

  }

  if(!pin){

    return alert("PIN is required");

  }

  if(!verifyPin(pin)){

    return alert("Incorrect PIN");

  }

  currentUser.balance += amount;

  currentUser.transactions.push(
    `Deposited ₹${amount} on ${new Date().toLocaleString()}`
  );

  updateUI();

  alert("Money Deposited");

}


// WITHDRAW

function withdrawMoney(){

  let amount =
  Number(document.getElementById("withdrawAmount").value);

  let pin =
  document.getElementById("withdrawPin").value;

  if(!amount || amount <= 0){

    return alert("Enter a valid amount greater than 0");

  }

  if(!pin){

    return alert("PIN is required");

  }

  if(!verifyPin(pin)){

    return alert("Incorrect PIN");

  }

  if(amount > currentUser.balance){

    return alert("Insufficient Balance");

  }

  currentUser.balance -= amount;

  currentUser.transactions.push(
    `Withdrawn ₹${amount} on ${new Date().toLocaleString()}`
  );

  updateUI();

  alert("Withdrawal Successful");

}


// TRANSFER

function transferMoney(){

  let receiver =
  document.getElementById("receiverName").value.trim();

  let amount =
  Number(document.getElementById("transferAmount").value);

  let pin =
  document.getElementById("transferPin").value;

  if(!receiver){

    return alert("Receiver name is required");

  }

  if(!amount || amount <= 0){

    return alert("Enter a valid amount greater than 0");

  }

  if(!pin){

    return alert("PIN is required");

  }

  if(!verifyPin(pin)){

    return alert("Incorrect PIN");

  }

  if(amount > currentUser.balance){

    return alert("Insufficient Balance");

  }

  currentUser.balance -= amount;

  currentUser.transactions.push(
    `Transferred ₹${amount} to ${receiver} on ${new Date().toLocaleString()}`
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

  document.getElementById(id)
  .classList.add("active");

}


// LOGOUT

function logout(){

  sessionStorage.clear();

  location.reload();

}