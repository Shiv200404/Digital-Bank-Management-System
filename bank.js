/* ================= DATABASE ================= */

let users =
JSON.parse(localStorage.getItem("users")) || [];

let currentUser = null;

let loginMode = false;

/* ================= AUTH ================= */

function toggleAuth(){

    loginMode = !loginMode;

    document.getElementById("authTitle")
    .innerHTML =
    loginMode ? "Login" : "Register";

    document.querySelector(".auth-box button")
    .innerHTML =
    loginMode ? "Login" : "Register";

}

function register(){

    let username =
    document.getElementById("username").value;

    let password =
    document.getElementById("password").value;

    let pin =
    document.getElementById("pin").value;

    if(loginMode){

        let found =
        users.find(
            u =>
            u.username === username &&
            u.password === password
        );

        if(!found){

            return alert("Invalid Credentials");

        }

        currentUser = found;

    }
    else{

        let user = {

            username,
            password,
            pin,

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

        localStorage.setItem(
            "users",
            JSON.stringify(users)
        );

        currentUser = user;

    }

    openDashboard();

}

/* ================= DASHBOARD ================= */

function openDashboard(){

    document.getElementById("authPage")
    .style.display = "none";

    document.getElementById("dashboard")
    .style.display = "flex";

    document.getElementById("welcome")
    .innerHTML =
    `Welcome, ${currentUser.username}`;

    updateUI();

}

/* ================= UI ================= */

function showSection(id){

    document
    .querySelectorAll(".section")
    .forEach(
        s => s.classList.remove("active")
    );

    document
    .getElementById(id)
    .classList.add("active");

}

function updateUI(){

    document.getElementById(
        "balanceDisplay"
    ).innerHTML =
    `₹${currentUser.balance}`;

    document.getElementById(
        "profileName"
    ).innerHTML =
    currentUser.username;

    document.getElementById(
        "profileAccount"
    ).innerHTML =
    currentUser.accountNumber;

    document.getElementById(
        "profileIfsc"
    ).innerHTML =
    currentUser.ifsc;

    document.getElementById(
        "cardUserName"
    ).innerHTML =
    currentUser.username;

    renderTransactions();

    renderBeneficiaries();

    localStorage.setItem(
        "users",
        JSON.stringify(users)
    );

}

/* ================= ACCOUNT TOGGLE ================= */

let accountVisible = false;

function toggleAccountNumber(){

    accountVisible = !accountVisible;

    document.getElementById(
        "maskedAccount"
    ).innerHTML =

    accountVisible

    ?

    currentUser.accountNumber

    :

    "XXXXXX4521";

}

/* ================= TRANSFER ================= */

function transferMoney(){

    let amount =
    Number(
        document.getElementById(
            "transferAmount"
        ).value
    );

    let receiver =
    document.getElementById(
        "receiver"
    ).value;

    let pin =
    document.getElementById(
        "transferPin"
    ).value;

    let type =
    document.getElementById(
        "transferType"
    ).value;

    if(pin !== currentUser.pin){

        return alert("Incorrect PIN");

    }

    if(amount > currentUser.balance){

        return alert("Insufficient Balance");

    }

    currentUser.balance -= amount;

    currentUser.transactions.unshift(
        `${type} Transfer of ₹${amount}
        to ${receiver}`
    );

    updateUI();

    alert("Transfer Successful");

}

/* ================= BENEFICIARY ================= */

function addBeneficiary(){

    let name =
    document.getElementById(
        "beneficiaryName"
    ).value;

    let account =
    document.getElementById(
        "beneficiaryAccount"
    ).value;

    let ifsc =
    document.getElementById(
        "beneficiaryIfsc"
    ).value;

    currentUser.beneficiaries.push({

        name,
        account,
        ifsc

    });

    updateUI();

    alert("Beneficiary Added");

}

function renderBeneficiaries(){

    let list =
    document.getElementById(
        "beneficiaryList"
    );

    list.innerHTML = "";

    currentUser.beneficiaries.forEach(b => {

        list.innerHTML += `

        <div class="transaction">

        ${b.name} |
        ${b.account} |
        ${b.ifsc}

        </div>

        `;

    });

}

/* ================= HISTORY ================= */

function renderTransactions(){

    let list =
    document.getElementById(
        "transactionList"
    );

    list.innerHTML = "";

    currentUser.transactions.forEach(t => {

        list.innerHTML += `

        <div class="transaction">

        ${t}

        </div>

        `;

    });

}

/* ================= BILL PAYMENT ================= */

function payBill(){

    let type =
    document.getElementById(
        "billType"
    ).value;

    let customerId =
    document.getElementById(
        "billCustomerId"
    ).value;

    let amount =
    Number(
        document.getElementById(
            "billAmount"
        ).value
    );

    let pin =
    document.getElementById(
        "billPin"
    ).value;

    if(pin !== currentUser.pin){

        return alert("Incorrect PIN");

    }

    currentUser.balance -= amount;

    currentUser.transactions.unshift(

        `${type} Paid ₹${amount}
        | Bill ID : ${customerId}`

    );

    updateUI();

    alert("Bill Payment Successful");

}

/* ================= QR ================= */

function generateQR(){

    document.getElementById(
        "generatedQR"
    ).innerHTML =

    `

    <img
    src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${currentUser.username}"
    width="180">

    <p style="margin-top:10px;">
    Scan To Pay ${currentUser.username}
    </p>

    `;

}

/* ================= UPI ================= */

function upiPayment(){

    let upi =
    document.getElementById(
        "upiId"
    ).value;

    let amount =
    Number(
        document.getElementById(
            "upiAmount"
        ).value
    );

    let pin =
    document.getElementById(
        "upiPin"
    ).value;

    if(pin !== currentUser.pin){

        return alert("Incorrect PIN");

    }

    currentUser.balance -= amount;

    currentUser.transactions.unshift(

        `UPI Payment ₹${amount}
        to ${upi}`

    );

    updateUI();

    alert("UPI Payment Successful");

}

/* ================= FD ================= */

function createFD(){

    let amount =
    Number(
        document.getElementById(
            "fdAmount"
        ).value
    );

    let years =
    Number(
        document.getElementById(
            "fdYears"
        ).value
    );

    let maturity =
    amount +
    (amount * 0.07 * years);

    currentUser.transactions.unshift(
        `FD Created ₹${amount}`
    );

    document.getElementById(
        "fdResult"
    ).innerHTML =

    `Maturity Amount :
    ₹${maturity.toFixed(2)}`;

    updateUI();

}

/* ================= LOAN ================= */

function checkLoanEligibility(){

    let salary =
    Number(
        document.getElementById(
            "salary"
        ).value
    );

    let credit =
    Number(
        document.getElementById(
            "creditScore"
        ).value
    );

    let existing =
    Number(
        document.getElementById(
            "existingLoan"
        ).value
    );

    if(

        salary >= 30000 &&

        credit >= 650 &&

        existing < 500000

    ){

        document.getElementById(
            "loanResult"
        ).innerHTML =

        "Eligible For Loan";

    }
    else{

        document.getElementById(
            "loanResult"
        ).innerHTML =

        "Not Eligible";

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

let blocked = false;

function toggleCard(){

    blocked = !blocked;

    document.getElementById(
        "cardStatus"
    ).innerHTML =

    `Card Status :
    ${blocked ? "Blocked" : "Active"}`;

}

function generateVirtualCard(){

    alert(
        "Virtual Card Generated\n\n4587 2211 9876 1234"
    );

}

function setLimit(){

    let limit =
    prompt("Enter ATM Limit");

    alert(
        `ATM Limit Set : ₹${limit}`
    );

}

/* ================= SECURITY ================= */

function changePassword(){

    let oldPass =
    document.getElementById(
        "oldPassword"
    ).value;

    let newPass =
    document.getElementById(
        "newPassword"
    ).value;

    if(oldPass !== currentUser.password){

        return alert(
            "Incorrect Old Password"
        );

    }

    currentUser.password = newPass;

    updateUI();

    alert("Password Changed");

}

function changePin(){

    let newPin =
    document.getElementById(
        "newPin"
    ).value;

    currentUser.pin = newPin;

    updateUI();

    alert("PIN Updated");

}

/* ================= LOGOUT ================= */

function logout(){

    location.reload();

}

/* ================= EXPORTS FOR TESTING ================= */

if(typeof module !== "undefined" && module.exports){
    module.exports = {
        getState: function(){ return { users, currentUser, loginMode, accountVisible, blocked }; },
        setState: function(state){
            if(state.users !== undefined) users = state.users;
            if(state.currentUser !== undefined) currentUser = state.currentUser;
            if(state.loginMode !== undefined) loginMode = state.loginMode;
            if(state.accountVisible !== undefined) accountVisible = state.accountVisible;
            if(state.blocked !== undefined) blocked = state.blocked;
        },
        toggleAuth,
        register,
        openDashboard,
        showSection,
        updateUI,
        toggleAccountNumber,
        transferMoney,
        addBeneficiary,
        renderBeneficiaries,
        renderTransactions,
        payBill,
        generateQR,
        upiPayment,
        createFD,
        checkLoanEligibility,
        applyLoan,
        toggleCard,
        generateVirtualCard,
        setLimit,
        changePassword,
        changePin,
        logout
    };
}
