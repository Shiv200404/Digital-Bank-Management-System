/**
 * Unit tests for bank.js
 * Covers: registration, login, fund transfer, bill payment, UPI,
 *         FD calculation, loan eligibility, beneficiary management,
 *         password/PIN change, card management, account toggle, QR generation.
 */

beforeEach(() => {
    // Full DOM skeleton matching index.html
    document.body.innerHTML = `
        <div id="authPage" style="display:block">
            <div class="auth-box">
                <h1 id="authTitle">Register</h1>
                <input id="username" />
                <input id="password" />
                <input id="pin" />
                <button>Register</button>
                <p>Already Registered? Login</p>
            </div>
        </div>
        <div id="dashboard" style="display:none">
            <h2 id="welcome"></h2>
            <div class="section active" id="home"></div>
            <div class="section" id="transfer"></div>
            <div class="section" id="history"></div>
            <div class="section" id="bill"></div>
            <div class="section" id="upi"></div>
            <div class="section" id="fd"></div>
            <div class="section" id="loan"></div>
            <div class="section" id="card"></div>
            <div class="section" id="profile"></div>
            <div class="section" id="security"></div>
            <h2 id="balanceDisplay"></h2>
            <h2 id="maskedAccount">XXXXXX4521</h2>
            <span id="profileName"></span>
            <span id="profileAccount"></span>
            <span id="profileIfsc"></span>
            <span id="cardUserName"></span>
            <div id="transactionList"></div>
            <div id="beneficiaryList"></div>
            <input id="transferAmount" />
            <input id="receiver" />
            <input id="transferPin" />
            <select id="transferType"><option>NEFT</option></select>
            <input id="beneficiaryName" />
            <input id="beneficiaryAccount" />
            <input id="beneficiaryIfsc" />
            <select id="billType"><option>Electricity Bill</option></select>
            <input id="billCustomerId" />
            <input id="billAmount" />
            <input id="billPin" />
            <input id="upiId" />
            <input id="upiAmount" />
            <input id="upiPin" />
            <input id="fdAmount" />
            <select id="fdYears"><option value="1">1 Year</option><option value="3">3 Years</option><option value="5">5 Years</option></select>
            <h3 id="fdResult"></h3>
            <input id="salary" />
            <input id="creditScore" />
            <input id="existingLoan" />
            <h3 id="loanResult"></h3>
            <h3 id="cardStatus">Card Status : Active</h3>
            <div id="generatedQR"></div>
            <input id="oldPassword" />
            <input id="newPassword" />
            <input id="newPin" />
        </div>
    `;

    // Mock localStorage
    const store = {};
    jest.spyOn(Storage.prototype, "getItem").mockImplementation(
        key => store[key] || null
    );
    jest.spyOn(Storage.prototype, "setItem").mockImplementation(
        (key, value) => { store[key] = value; }
    );

    jest.spyOn(window, "alert").mockImplementation(() => {});
    jest.spyOn(window, "prompt").mockImplementation(() => "25000");

    jest.resetModules();
});

afterEach(() => {
    jest.restoreAllMocks();
});

function loadBank() {
    return require("./bank");
}

function createTestUser(overrides = {}) {
    return {
        username: "testuser",
        password: "testpass",
        pin: "1234",
        balance: 50000,
        accountNumber: 123456789012,
        ifsc: "AUDB0004521",
        transactions: [],
        beneficiaries: [],
        ...overrides
    };
}

// ───────────────────────── REGISTRATION ─────────────────────────

describe("register (registration mode)", () => {
    test("creates a new user with default balance 50000", () => {
        const bank = loadBank();

        document.getElementById("username").value = "alice";
        document.getElementById("password").value = "pass123";
        document.getElementById("pin").value = "4321";

        bank.register();

        const { users, currentUser } = bank.getState();
        expect(users).toHaveLength(1);
        expect(currentUser.username).toBe("alice");
        expect(currentUser.balance).toBe(50000);
        expect(currentUser.ifsc).toBe("AUDB0004521");
        expect(currentUser.transactions).toEqual([]);
        expect(currentUser.beneficiaries).toEqual([]);
    });

    test("generates a 12-digit account number", () => {
        const bank = loadBank();

        document.getElementById("username").value = "bob";
        document.getElementById("password").value = "pw";
        document.getElementById("pin").value = "9999";

        bank.register();

        const accNum = bank.getState().currentUser.accountNumber;
        expect(accNum).toBeGreaterThanOrEqual(100000000000);
        expect(accNum).toBeLessThan(1000000000000);
    });

    test("persists new user to localStorage", () => {
        const bank = loadBank();

        document.getElementById("username").value = "carol";
        document.getElementById("password").value = "cpw";
        document.getElementById("pin").value = "5555";

        bank.register();

        expect(localStorage.setItem).toHaveBeenCalledWith(
            "users",
            expect.stringContaining("carol")
        );
    });

    test("opens dashboard after registration", () => {
        const bank = loadBank();

        document.getElementById("username").value = "dave";
        document.getElementById("password").value = "dpw";
        document.getElementById("pin").value = "6666";

        bank.register();

        expect(document.getElementById("authPage").style.display).toBe("none");
        expect(document.getElementById("dashboard").style.display).toBe("flex");
    });
});

// ───────────────────────── LOGIN ─────────────────────────

describe("register (login mode)", () => {
    test("logs in with valid credentials", () => {
        const bank = loadBank();

        // Register a user first
        document.getElementById("username").value = "eve";
        document.getElementById("password").value = "evepass";
        document.getElementById("pin").value = "7777";
        bank.register();

        // Switch to login mode
        bank.setState({ loginMode: true, currentUser: null });

        document.getElementById("username").value = "eve";
        document.getElementById("password").value = "evepass";

        bank.register();

        expect(bank.getState().currentUser.username).toBe("eve");
    });

    test("rejects invalid login credentials", () => {
        const bank = loadBank();
        bank.setState({ loginMode: true });

        document.getElementById("username").value = "nobody";
        document.getElementById("password").value = "wrong";

        bank.register();

        expect(window.alert).toHaveBeenCalledWith("Invalid Credentials");
    });
});

// ───────────────────────── TOGGLE AUTH ─────────────────────────

describe("toggleAuth", () => {
    test("switches between Login and Register titles", () => {
        const bank = loadBank();

        bank.toggleAuth();
        expect(document.getElementById("authTitle").innerHTML).toBe("Login");

        bank.toggleAuth();
        expect(document.getElementById("authTitle").innerHTML).toBe("Register");
    });
});

// ───────────────────────── FUND TRANSFER ─────────────────────────

describe("transferMoney", () => {
    let bank;

    beforeEach(() => {
        bank = loadBank();
        bank.setState({
            currentUser: createTestUser(),
            users: [createTestUser()]
        });
    });

    test("deducts amount on valid transfer", () => {
        document.getElementById("transferAmount").value = "5000";
        document.getElementById("receiver").value = "receiver1";
        document.getElementById("transferPin").value = "1234";

        bank.transferMoney();

        expect(bank.getState().currentUser.balance).toBe(45000);
        expect(window.alert).toHaveBeenCalledWith("Transfer Successful");
    });

    test("records transfer with type and receiver in transactions", () => {
        document.getElementById("transferAmount").value = "1000";
        document.getElementById("receiver").value = "charlie";
        document.getElementById("transferPin").value = "1234";

        bank.transferMoney();

        const txns = bank.getState().currentUser.transactions;
        expect(txns).toHaveLength(1);
        expect(txns[0]).toContain("NEFT");
        expect(txns[0]).toContain("1000");
        expect(txns[0]).toContain("charlie");
    });

    test("rejects transfer with wrong PIN", () => {
        document.getElementById("transferAmount").value = "100";
        document.getElementById("receiver").value = "x";
        document.getElementById("transferPin").value = "0000";

        bank.transferMoney();

        expect(window.alert).toHaveBeenCalledWith("Incorrect PIN");
        expect(bank.getState().currentUser.balance).toBe(50000);
    });

    test("rejects transfer exceeding balance", () => {
        document.getElementById("transferAmount").value = "99999";
        document.getElementById("receiver").value = "x";
        document.getElementById("transferPin").value = "1234";

        bank.transferMoney();

        expect(window.alert).toHaveBeenCalledWith("Insufficient Balance");
        expect(bank.getState().currentUser.balance).toBe(50000);
    });
});

// ───────────────────────── BILL PAYMENT ─────────────────────────

describe("payBill", () => {
    let bank;

    beforeEach(() => {
        bank = loadBank();
        bank.setState({
            currentUser: createTestUser(),
            users: [createTestUser()]
        });
    });

    test("deducts bill amount and records transaction", () => {
        document.getElementById("billAmount").value = "2000";
        document.getElementById("billCustomerId").value = "CUST001";
        document.getElementById("billPin").value = "1234";

        bank.payBill();

        expect(bank.getState().currentUser.balance).toBe(48000);
        const txns = bank.getState().currentUser.transactions;
        expect(txns[0]).toContain("Electricity Bill");
        expect(txns[0]).toContain("2000");
        expect(txns[0]).toContain("CUST001");
        expect(window.alert).toHaveBeenCalledWith("Bill Payment Successful");
    });

    test("rejects bill payment with wrong PIN", () => {
        document.getElementById("billAmount").value = "500";
        document.getElementById("billCustomerId").value = "X";
        document.getElementById("billPin").value = "0000";

        bank.payBill();

        expect(window.alert).toHaveBeenCalledWith("Incorrect PIN");
        expect(bank.getState().currentUser.balance).toBe(50000);
    });
});

// ───────────────────────── UPI PAYMENT ─────────────────────────

describe("upiPayment", () => {
    let bank;

    beforeEach(() => {
        bank = loadBank();
        bank.setState({
            currentUser: createTestUser(),
            users: [createTestUser()]
        });
    });

    test("deducts UPI amount and records transaction", () => {
        document.getElementById("upiId").value = "user@upi";
        document.getElementById("upiAmount").value = "3000";
        document.getElementById("upiPin").value = "1234";

        bank.upiPayment();

        expect(bank.getState().currentUser.balance).toBe(47000);
        const txns = bank.getState().currentUser.transactions;
        expect(txns[0]).toContain("UPI Payment");
        expect(txns[0]).toContain("3000");
        expect(txns[0]).toContain("user@upi");
        expect(window.alert).toHaveBeenCalledWith("UPI Payment Successful");
    });

    test("rejects UPI payment with wrong PIN", () => {
        document.getElementById("upiId").value = "x@upi";
        document.getElementById("upiAmount").value = "100";
        document.getElementById("upiPin").value = "9999";

        bank.upiPayment();

        expect(window.alert).toHaveBeenCalledWith("Incorrect PIN");
        expect(bank.getState().currentUser.balance).toBe(50000);
    });
});

// ───────────────────────── FD CALCULATION ─────────────────────────

describe("createFD", () => {
    let bank;

    beforeEach(() => {
        bank = loadBank();
        bank.setState({
            currentUser: createTestUser(),
            users: [createTestUser()]
        });
    });

    test("calculates maturity at 7% simple interest for 1 year", () => {
        document.getElementById("fdAmount").value = "100000";
        document.getElementById("fdYears").value = "1";

        bank.createFD();

        const result = document.getElementById("fdResult").innerHTML;
        expect(result).toContain("107000.00");
    });

    test("calculates maturity for 3 years", () => {
        document.getElementById("fdAmount").value = "50000";
        document.getElementById("fdYears").value = "3";

        bank.createFD();

        // 50000 + (50000 * 0.07 * 3) = 50000 + 10500 = 60500
        const result = document.getElementById("fdResult").innerHTML;
        expect(result).toContain("60500.00");
    });

    test("calculates maturity for 5 years", () => {
        document.getElementById("fdAmount").value = "200000";
        document.getElementById("fdYears").value = "5";

        bank.createFD();

        // 200000 + (200000 * 0.07 * 5) = 200000 + 70000 = 270000
        const result = document.getElementById("fdResult").innerHTML;
        expect(result).toContain("270000.00");
    });

    test("records FD creation in transactions", () => {
        document.getElementById("fdAmount").value = "10000";
        document.getElementById("fdYears").value = "1";

        bank.createFD();

        const txns = bank.getState().currentUser.transactions;
        expect(txns[0]).toContain("FD Created ₹10000");
    });
});

// ───────────────────────── LOAN ELIGIBILITY ─────────────────────────

describe("checkLoanEligibility", () => {
    let bank;

    beforeEach(() => {
        bank = loadBank();
        bank.setState({
            currentUser: createTestUser(),
            users: [createTestUser()]
        });
    });

    test("eligible when salary >= 30000, credit >= 650, existing < 500000", () => {
        document.getElementById("salary").value = "50000";
        document.getElementById("creditScore").value = "700";
        document.getElementById("existingLoan").value = "100000";

        bank.checkLoanEligibility();

        expect(document.getElementById("loanResult").innerHTML).toBe(
            "Eligible For Loan"
        );
    });

    test("eligible at exact boundary values", () => {
        document.getElementById("salary").value = "30000";
        document.getElementById("creditScore").value = "650";
        document.getElementById("existingLoan").value = "499999";

        bank.checkLoanEligibility();

        expect(document.getElementById("loanResult").innerHTML).toBe(
            "Eligible For Loan"
        );
    });

    test("not eligible when salary < 30000", () => {
        document.getElementById("salary").value = "25000";
        document.getElementById("creditScore").value = "700";
        document.getElementById("existingLoan").value = "0";

        bank.checkLoanEligibility();

        expect(document.getElementById("loanResult").innerHTML).toBe(
            "Not Eligible"
        );
    });

    test("not eligible when credit score < 650", () => {
        document.getElementById("salary").value = "50000";
        document.getElementById("creditScore").value = "600";
        document.getElementById("existingLoan").value = "0";

        bank.checkLoanEligibility();

        expect(document.getElementById("loanResult").innerHTML).toBe(
            "Not Eligible"
        );
    });

    test("not eligible when existing loan >= 500000", () => {
        document.getElementById("salary").value = "50000";
        document.getElementById("creditScore").value = "700";
        document.getElementById("existingLoan").value = "500000";

        bank.checkLoanEligibility();

        expect(document.getElementById("loanResult").innerHTML).toBe(
            "Not Eligible"
        );
    });
});

// ───────────────────────── APPLY LOAN ─────────────────────────

describe("applyLoan", () => {
    test("records loan application in transactions", () => {
        const bank = loadBank();
        bank.setState({
            currentUser: createTestUser(),
            users: [createTestUser()]
        });

        bank.applyLoan();

        const txns = bank.getState().currentUser.transactions;
        expect(txns[0]).toBe("Loan Application Submitted");
        expect(window.alert).toHaveBeenCalledWith("Loan Application Submitted");
    });
});

// ───────────────────────── BENEFICIARY ─────────────────────────

describe("addBeneficiary", () => {
    test("adds a beneficiary to the current user", () => {
        const bank = loadBank();
        bank.setState({
            currentUser: createTestUser(),
            users: [createTestUser()]
        });

        document.getElementById("beneficiaryName").value = "John";
        document.getElementById("beneficiaryAccount").value = "ACC123";
        document.getElementById("beneficiaryIfsc").value = "IFSC001";

        bank.addBeneficiary();

        const bens = bank.getState().currentUser.beneficiaries;
        expect(bens).toHaveLength(1);
        expect(bens[0]).toEqual({
            name: "John",
            account: "ACC123",
            ifsc: "IFSC001"
        });
        expect(window.alert).toHaveBeenCalledWith("Beneficiary Added");
    });

    test("accumulates multiple beneficiaries", () => {
        const bank = loadBank();
        bank.setState({
            currentUser: createTestUser(),
            users: [createTestUser()]
        });

        document.getElementById("beneficiaryName").value = "A";
        document.getElementById("beneficiaryAccount").value = "1";
        document.getElementById("beneficiaryIfsc").value = "X";
        bank.addBeneficiary();

        document.getElementById("beneficiaryName").value = "B";
        document.getElementById("beneficiaryAccount").value = "2";
        document.getElementById("beneficiaryIfsc").value = "Y";
        bank.addBeneficiary();

        expect(bank.getState().currentUser.beneficiaries).toHaveLength(2);
    });
});

// ───────────────────────── RENDER BENEFICIARIES ─────────────────────────

describe("renderBeneficiaries", () => {
    test("renders beneficiary entries into the DOM", () => {
        const bank = loadBank();
        bank.setState({
            currentUser: createTestUser({
                beneficiaries: [
                    { name: "Alice", account: "ACC1", ifsc: "IFSC1" },
                    { name: "Bob", account: "ACC2", ifsc: "IFSC2" }
                ]
            }),
            users: []
        });

        bank.renderBeneficiaries();

        const html = document.getElementById("beneficiaryList").innerHTML;
        expect(html).toContain("Alice");
        expect(html).toContain("Bob");
        expect(html).toContain("ACC1");
        expect(html).toContain("IFSC2");
    });
});

// ───────────────────────── RENDER TRANSACTIONS ─────────────────────────

describe("renderTransactions", () => {
    test("renders transaction entries into the DOM", () => {
        const bank = loadBank();
        bank.setState({
            currentUser: createTestUser({
                transactions: ["Deposit ₹5000", "Withdrawal ₹2000"]
            }),
            users: []
        });

        bank.renderTransactions();

        const html = document.getElementById("transactionList").innerHTML;
        expect(html).toContain("Deposit ₹5000");
        expect(html).toContain("Withdrawal ₹2000");
    });
});

// ───────────────────────── CHANGE PASSWORD ─────────────────────────

describe("changePassword", () => {
    let bank;

    beforeEach(() => {
        bank = loadBank();
        bank.setState({
            currentUser: createTestUser({ password: "oldpw" }),
            users: [createTestUser({ password: "oldpw" })]
        });
    });

    test("changes password when old password matches", () => {
        document.getElementById("oldPassword").value = "oldpw";
        document.getElementById("newPassword").value = "newpw";

        bank.changePassword();

        expect(bank.getState().currentUser.password).toBe("newpw");
        expect(window.alert).toHaveBeenCalledWith("Password Changed");
    });

    test("rejects when old password is incorrect", () => {
        document.getElementById("oldPassword").value = "wrongpw";
        document.getElementById("newPassword").value = "newpw";

        bank.changePassword();

        expect(bank.getState().currentUser.password).toBe("oldpw");
        expect(window.alert).toHaveBeenCalledWith("Incorrect Old Password");
    });
});

// ───────────────────────── CHANGE PIN ─────────────────────────

describe("changePin", () => {
    test("updates PIN", () => {
        const bank = loadBank();
        bank.setState({
            currentUser: createTestUser(),
            users: [createTestUser()]
        });

        document.getElementById("newPin").value = "9876";

        bank.changePin();

        expect(bank.getState().currentUser.pin).toBe("9876");
        expect(window.alert).toHaveBeenCalledWith("PIN Updated");
    });
});

// ───────────────────────── CARD MANAGEMENT ─────────────────────────

describe("toggleCard", () => {
    test("toggles card status between Active and Blocked", () => {
        const bank = loadBank();

        bank.toggleCard();
        expect(document.getElementById("cardStatus").innerHTML).toContain("Blocked");

        bank.toggleCard();
        expect(document.getElementById("cardStatus").innerHTML).toContain("Active");
    });
});

describe("generateVirtualCard", () => {
    test("alerts with virtual card number", () => {
        const bank = loadBank();

        bank.generateVirtualCard();

        expect(window.alert).toHaveBeenCalledWith(
            expect.stringContaining("4587 2211 9876 1234")
        );
    });
});

describe("setLimit", () => {
    test("prompts for limit and confirms", () => {
        const bank = loadBank();

        bank.setLimit();

        expect(window.prompt).toHaveBeenCalledWith("Enter ATM Limit");
        expect(window.alert).toHaveBeenCalledWith("ATM Limit Set : ₹25000");
    });
});

// ───────────────────────── ACCOUNT NUMBER TOGGLE ─────────────────────────

describe("toggleAccountNumber", () => {
    test("shows account number then masks it", () => {
        const bank = loadBank();
        bank.setState({
            currentUser: createTestUser({ accountNumber: 999888777666 })
        });

        bank.toggleAccountNumber();
        expect(document.getElementById("maskedAccount").innerHTML).toBe("999888777666");

        bank.toggleAccountNumber();
        expect(document.getElementById("maskedAccount").innerHTML).toBe("XXXXXX4521");
    });
});

// ───────────────────────── QR GENERATION ─────────────────────────

describe("generateQR", () => {
    test("renders QR image with username", () => {
        const bank = loadBank();
        bank.setState({
            currentUser: createTestUser({ username: "qruser" })
        });

        bank.generateQR();

        const html = document.getElementById("generatedQR").innerHTML;
        expect(html).toContain("qruser");
        expect(html).toContain("api.qrserver.com");
        expect(html).toContain("img");
    });
});

// ───────────────────────── SECTION SWITCHING ─────────────────────────

describe("showSection", () => {
    test("activates requested section and deactivates others", () => {
        const bank = loadBank();

        bank.showSection("transfer");

        expect(
            document.getElementById("transfer").classList.contains("active")
        ).toBe(true);
        expect(
            document.getElementById("home").classList.contains("active")
        ).toBe(false);
    });
});

// ───────────────────────── UPDATE UI ─────────────────────────

describe("updateUI", () => {
    test("populates balance, profile, and card info", () => {
        const bank = loadBank();
        const user = createTestUser({
            username: "uidemo",
            balance: 77777,
            accountNumber: 111222333444,
            ifsc: "AUDB0004521"
        });
        bank.setState({ currentUser: user, users: [user] });

        bank.updateUI();

        expect(document.getElementById("balanceDisplay").innerHTML).toBe("₹77777");
        expect(document.getElementById("profileName").innerHTML).toBe("uidemo");
        expect(document.getElementById("profileAccount").innerHTML).toBe("111222333444");
        expect(document.getElementById("profileIfsc").innerHTML).toBe("AUDB0004521");
        expect(document.getElementById("cardUserName").innerHTML).toBe("uidemo");
    });
});
