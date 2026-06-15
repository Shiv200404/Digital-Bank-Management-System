/* ================= SHARED UTILITIES ================= */

function $(id){
    return document.getElementById(id);
}

function getVal(id){
    return $(id).value;
}

function getNumVal(id){
    return Number($(id).value);
}

function setText(id, html){
    $(id).innerHTML = html;
}

function saveUsers(){
    localStorage.setItem("users", JSON.stringify(users));
}

function verifyPin(pin){
    if(pin !== currentUser.pin){
        alert("Incorrect PIN");
        return false;
    }
    return true;
}

function checkBalance(amount){
    if(amount > currentUser.balance){
        alert("Insufficient Balance");
        return false;
    }
    return true;
}

function processPayment(amount, description, successMsg){
    if(!checkBalance(amount)){
        return false;
    }

    currentUser.balance -= amount;

    currentUser.transactions.unshift(description);

    updateUI();

    alert(successMsg);

    return true;
}

function renderList(containerId, items, templateFn){
    var container = $(containerId);

    container.innerHTML = "";

    items.forEach(function(item){
        container.innerHTML += '<div class="transaction">' + templateFn(item) + '</div>';
    });
}

/* ================= DATABASE ================= */

var users =
JSON.parse(localStorage.getItem("users")) || [];

var currentUser = null;

var loginMode = false;

/* ================= AUTH ================= */

function toggleAuth(){

    loginMode = !loginMode;

    setText("authTitle",
    loginMode ? "Login" : "Register");

    document.querySelector(".auth-box button")
    .innerHTML =
    loginMode ? "Login" : "Register";

}

function register(){

    var username = getVal("username");
    var password = getVal("password");
    var pin = getVal("pin");

    if(loginMode){

        var found =
        users.find(function(u){
            return u.username === username &&
            u.password === password;
        });

        if(!found){
            return alert("Invalid Credentials");
        }

        currentUser = found;

    }
    else{

        var user = {

            username: username,
            password: password,
            pin: pin,

            balance:50000,

            accountNumber:
            Math.floor(
                100000000000 +
                Math.random()*900000000000
            ),

            ifsc:"AUDB0004521",

            transactions:[],

            beneficiaries:[]
        };

        users.push(user);

        saveUsers();

        currentUser = user;

    }

    openDashboard();

}

/* ================= DASHBOARD ================= */

function openDashboard(){

    $("authPage").style.display = "none";

    $("dashboard").style.display = "flex";

    setText("welcome",
    "Welcome, " + currentUser.username);

    updateUI();

}

/* ================= UI ================= */

function showSection(id){

    document
    .querySelectorAll(".section")
    .forEach(function(s){
        s.classList.remove("active");
    });

    $(id).classList.add("active");

}

function updateUI(){

    setText("balanceDisplay",
    "\u20B9" + currentUser.balance);

    setText("profileName",
    currentUser.username);

    setText("profileAccount",
    currentUser.accountNumber);

    setText("profileIfsc",
    currentUser.ifsc);

    setText("cardUserName",
    currentUser.username);

    renderTransactions();

    renderBeneficiaries();

    saveUsers();

}

/* ================= ACCOUNT TOGGLE ================= */

var accountVisible = false;

function toggleAccountNumber(){

    accountVisible = !accountVisible;

    setText("maskedAccount",
    accountVisible
    ? currentUser.accountNumber
    : "XXXXXX4521");

}

/* ================= TRANSFER ================= */

function transferMoney(){

    var amount = getNumVal("transferAmount");
    var receiver = getVal("receiver");
    var pin = getVal("transferPin");
    var type = getVal("transferType");

    if(!verifyPin(pin)){
        return;
    }

    processPayment(
        amount,
        type + " Transfer of \u20B9" + amount + " to " + receiver,
        "Transfer Successful"
    );

}

/* ================= BENEFICIARY ================= */

function addBeneficiary(){

    var name = getVal("beneficiaryName");
    var account = getVal("beneficiaryAccount");
    var ifsc = getVal("beneficiaryIfsc");

    currentUser.beneficiaries.push({
        name: name,
        account: account,
        ifsc: ifsc
    });

    updateUI();

    alert("Beneficiary Added");

}

function renderBeneficiaries(){

    renderList("beneficiaryList",
    currentUser.beneficiaries,
    function(b){
        return b.name + " | " + b.account + " | " + b.ifsc;
    });

}

/* ================= HISTORY ================= */

function renderTransactions(){

    renderList("transactionList",
    currentUser.transactions,
    function(t){
        return t;
    });

}

/* ================= BILL PAYMENT ================= */

function payBill(){

    var type = getVal("billType");
    var customerId = getVal("billCustomerId");
    var amount = getNumVal("billAmount");
    var pin = getVal("billPin");

    if(!verifyPin(pin)){
        return;
    }

    processPayment(
        amount,
        type + " Paid \u20B9" + amount + " | Bill ID : " + customerId,
        "Bill Payment Successful"
    );

}

/* ================= QR ================= */

function generateQR(){

    setText("generatedQR",
    '<img src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=' +
    currentUser.username +
    '" width="180">' +
    '<p style="margin-top:10px;">Scan To Pay ' +
    currentUser.username +
    '</p>');

}

/* ================= UPI ================= */

function upiPayment(){

    var upi = getVal("upiId");
    var amount = getNumVal("upiAmount");
    var pin = getVal("upiPin");

    if(!verifyPin(pin)){
        return;
    }

    processPayment(
        amount,
        "UPI Payment \u20B9" + amount + " to " + upi,
        "UPI Payment Successful"
    );

}

/* ================= FD ================= */

function createFD(){

    var amount = getNumVal("fdAmount");
    var years = getNumVal("fdYears");

    var maturity =
    amount + (amount * 0.07 * years);

    currentUser.transactions.unshift(
        "FD Created \u20B9" + amount
    );

    setText("fdResult",
    "Maturity Amount : \u20B9" + maturity.toFixed(2));

    updateUI();

}

/* ================= LOAN ================= */

function checkLoanEligibility(){

    var salary = getNumVal("salary");
    var credit = getNumVal("creditScore");
    var existing = getNumVal("existingLoan");

    if(
        salary >= 30000 &&
        credit >= 650 &&
        existing < 500000
    ){
        setText("loanResult", "Eligible For Loan");
    }
    else{
        setText("loanResult", "Not Eligible");
    }

}

function applyLoan(){

    currentUser.transactions.unshift(
        "Loan Application Submitted"
    );

    updateUI();

    alert("Loan Application Submitted");

}

/* ================= CARD ================= */

var blocked = false;

function toggleCard(){

    blocked = !blocked;

    setText("cardStatus",
    "Card Status : " + (blocked ? "Blocked" : "Active"));

}

function generateVirtualCard(){

    alert(
        "Virtual Card Generated\n\n4587 2211 9876 1234"
    );

}

function setLimit(){

    var limit = prompt("Enter ATM Limit");

    alert("ATM Limit Set : \u20B9" + limit);

}

/* ================= SECURITY ================= */

function changePassword(){

    var oldPass = getVal("oldPassword");
    var newPass = getVal("newPassword");

    if(oldPass !== currentUser.password){
        return alert("Incorrect Old Password");
    }

    currentUser.password = newPass;

    updateUI();

    alert("Password Changed");

}

function changePin(){

    var newPin = getVal("newPin");

    currentUser.pin = newPin;

    updateUI();

    alert("PIN Updated");

}

/* ================= LOGOUT ================= */

function logout(){

    location.reload();

}
