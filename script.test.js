/**
 * Unit tests for script.js
 * Covers: authentication, PIN verification, deposit, withdraw, transfer,
 *         balance view, section switching, and user persistence.
 */

beforeEach(() => {
    // Minimal DOM elements required by script.js
    document.body.innerHTML = `
        <div id="loginBox"></div>
        <div id="registerBox" class="hidden"></div>
        <div class="auth-container"></div>
        <div id="dashboard" class="hidden"></div>
        <input id="registerUsername" />
        <input id="registerPassword" />
        <input id="registerPin" />
        <input id="loginUsername" />
        <input id="loginPassword" />
        <span id="welcomeText"></span>
        <span id="profileName"></span>
        <span id="accountNumber"></span>
        <span id="homeBalance"></span>
        <span id="totalTransactions"></span>
        <ul id="historyList"></ul>
        <input id="balancePin" />
        <span id="balanceResult"></span>
        <input id="depositAmount" />
        <input id="depositPin" />
        <input id="withdrawAmount" />
        <input id="withdrawPin" />
        <input id="receiverName" />
        <input id="transferAmount" />
        <input id="transferPin" />
        <div class="section active" id="home"></div>
        <div class="section" id="transfer"></div>
        <div class="section" id="history"></div>
    `;

    // Mock localStorage
    const store = {};
    jest.spyOn(Storage.prototype, "getItem").mockImplementation(
        key => store[key] || null
    );
    jest.spyOn(Storage.prototype, "setItem").mockImplementation(
        (key, value) => { store[key] = value; }
    );

    // Mock alert
    jest.spyOn(window, "alert").mockImplementation(() => {});

    // Fresh module per test
    jest.resetModules();
});

afterEach(() => {
    jest.restoreAllMocks();
});

function loadScript() {
    return require("./script");
}

// ───────────────────────── REGISTRATION ─────────────────────────

describe("registerUser", () => {
    test("creates a user with default balance of 50000", () => {
        const mod = loadScript();

        document.getElementById("registerUsername").value = "alice";
        document.getElementById("registerPassword").value = "pass123";
        document.getElementById("registerPin").value = "1234";

        mod.registerUser();

        const { users } = mod.getState();
        expect(users).toHaveLength(1);
        expect(users[0].username).toBe("alice");
        expect(users[0].password).toBe("pass123");
        expect(users[0].pin).toBe("1234");
        expect(users[0].balance).toBe(50000);
        expect(users[0].transactions).toEqual([]);
        expect(users[0].accountNumber).toMatch(/^NB\d+$/);
    });

    test("rejects PIN that is not 4 digits", () => {
        const mod = loadScript();

        document.getElementById("registerUsername").value = "bob";
        document.getElementById("registerPassword").value = "pass";
        document.getElementById("registerPin").value = "12";

        mod.registerUser();

        expect(window.alert).toHaveBeenCalledWith("PIN must be 4 digits");
        expect(mod.getState().users).toHaveLength(0);
    });

    test("persists users to localStorage", () => {
        const mod = loadScript();

        document.getElementById("registerUsername").value = "carol";
        document.getElementById("registerPassword").value = "pw";
        document.getElementById("registerPin").value = "9999";

        mod.registerUser();

        expect(localStorage.setItem).toHaveBeenCalledWith(
            "users",
            expect.stringContaining("carol")
        );
    });
});

// ───────────────────────── LOGIN ─────────────────────────

describe("loginUser", () => {
    test("logs in with correct credentials", () => {
        const mod = loadScript();

        // Register first
        document.getElementById("registerUsername").value = "dave";
        document.getElementById("registerPassword").value = "secret";
        document.getElementById("registerPin").value = "4444";
        mod.registerUser();

        // Login
        document.getElementById("loginUsername").value = "dave";
        document.getElementById("loginPassword").value = "secret";
        mod.loginUser();

        const { currentUser } = mod.getState();
        expect(currentUser).not.toBeNull();
        expect(currentUser.username).toBe("dave");
    });

    test("rejects invalid credentials", () => {
        const mod = loadScript();

        document.getElementById("loginUsername").value = "nobody";
        document.getElementById("loginPassword").value = "wrong";
        mod.loginUser();

        expect(window.alert).toHaveBeenCalledWith("Invalid Credentials");
        expect(mod.getState().currentUser).toBeNull();
    });
});

// ───────────────────────── PIN VERIFICATION ─────────────────────────

describe("verifyPin", () => {
    test("returns true for matching PIN", () => {
        const mod = loadScript();
        mod.setState({
            currentUser: { pin: "1234" }
        });
        expect(mod.verifyPin("1234")).toBe(true);
    });

    test("returns false for wrong PIN", () => {
        const mod = loadScript();
        mod.setState({
            currentUser: { pin: "1234" }
        });
        expect(mod.verifyPin("0000")).toBe(false);
    });
});

// ───────────────────────── VIEW BALANCE ─────────────────────────

describe("viewBalance", () => {
    test("displays balance when PIN is correct", () => {
        const mod = loadScript();
        mod.setState({
            currentUser: { pin: "5555", balance: 12345 }
        });

        document.getElementById("balancePin").value = "5555";
        mod.viewBalance();

        expect(document.getElementById("balanceResult").innerHTML).toBe("₹12345");
    });

    test("alerts on incorrect PIN", () => {
        const mod = loadScript();
        mod.setState({
            currentUser: { pin: "5555", balance: 12345 }
        });

        document.getElementById("balancePin").value = "0000";
        mod.viewBalance();

        expect(window.alert).toHaveBeenCalledWith("Incorrect PIN");
    });
});

// ───────────────────────── DEPOSIT ─────────────────────────

describe("depositMoney", () => {
    let mod;

    beforeEach(() => {
        mod = loadScript();
        mod.setState({
            currentUser: {
                pin: "1111",
                balance: 50000,
                transactions: [],
                username: "testuser",
                accountNumber: "NB123456"
            },
            users: []
        });
        // updateUI reads extra DOM elements
        document.getElementById("welcomeText").innerHTML = "";
        document.getElementById("profileName").innerHTML = "";
        document.getElementById("accountNumber").innerHTML = "";
    });

    test("increases balance by deposit amount", () => {
        document.getElementById("depositAmount").value = "5000";
        document.getElementById("depositPin").value = "1111";

        mod.depositMoney();

        expect(mod.getState().currentUser.balance).toBe(55000);
        expect(window.alert).toHaveBeenCalledWith("Money Deposited");
    });

    test("records deposit in transactions", () => {
        document.getElementById("depositAmount").value = "2500";
        document.getElementById("depositPin").value = "1111";

        mod.depositMoney();

        const txns = mod.getState().currentUser.transactions;
        expect(txns).toHaveLength(1);
        expect(txns[0]).toContain("Deposited ₹2500");
    });

    test("rejects deposit with wrong PIN", () => {
        document.getElementById("depositAmount").value = "1000";
        document.getElementById("depositPin").value = "9999";

        mod.depositMoney();

        expect(window.alert).toHaveBeenCalledWith("Incorrect PIN");
        expect(mod.getState().currentUser.balance).toBe(50000);
    });
});

// ───────────────────────── WITHDRAW ─────────────────────────

describe("withdrawMoney", () => {
    let mod;

    beforeEach(() => {
        mod = loadScript();
        mod.setState({
            currentUser: {
                pin: "2222",
                balance: 10000,
                transactions: [],
                username: "testuser",
                accountNumber: "NB654321"
            },
            users: []
        });
    });

    test("decreases balance on valid withdrawal", () => {
        document.getElementById("withdrawAmount").value = "3000";
        document.getElementById("withdrawPin").value = "2222";

        mod.withdrawMoney();

        expect(mod.getState().currentUser.balance).toBe(7000);
        expect(window.alert).toHaveBeenCalledWith("Withdrawal Successful");
    });

    test("records withdrawal in transactions", () => {
        document.getElementById("withdrawAmount").value = "1500";
        document.getElementById("withdrawPin").value = "2222";

        mod.withdrawMoney();

        const txns = mod.getState().currentUser.transactions;
        expect(txns).toHaveLength(1);
        expect(txns[0]).toContain("Withdrawn ₹1500");
    });

    test("rejects withdrawal with wrong PIN", () => {
        document.getElementById("withdrawAmount").value = "1000";
        document.getElementById("withdrawPin").value = "0000";

        mod.withdrawMoney();

        expect(window.alert).toHaveBeenCalledWith("Incorrect PIN");
        expect(mod.getState().currentUser.balance).toBe(10000);
    });

    test("rejects withdrawal exceeding balance", () => {
        document.getElementById("withdrawAmount").value = "20000";
        document.getElementById("withdrawPin").value = "2222";

        mod.withdrawMoney();

        expect(window.alert).toHaveBeenCalledWith("Insufficient Balance");
        expect(mod.getState().currentUser.balance).toBe(10000);
    });
});

// ───────────────────────── TRANSFER ─────────────────────────

describe("transferMoney", () => {
    let mod;

    beforeEach(() => {
        mod = loadScript();
        mod.setState({
            currentUser: {
                pin: "3333",
                balance: 20000,
                transactions: [],
                username: "sender",
                accountNumber: "NB111111"
            },
            users: []
        });
    });

    test("deducts amount on valid transfer", () => {
        document.getElementById("receiverName").value = "receiverUser";
        document.getElementById("transferAmount").value = "5000";
        document.getElementById("transferPin").value = "3333";

        mod.transferMoney();

        expect(mod.getState().currentUser.balance).toBe(15000);
        expect(window.alert).toHaveBeenCalledWith("Transfer Successful");
    });

    test("records transfer in transactions with receiver name", () => {
        document.getElementById("receiverName").value = "charlie";
        document.getElementById("transferAmount").value = "1000";
        document.getElementById("transferPin").value = "3333";

        mod.transferMoney();

        const txns = mod.getState().currentUser.transactions;
        expect(txns).toHaveLength(1);
        expect(txns[0]).toContain("Transferred ₹1000");
        expect(txns[0]).toContain("charlie");
    });

    test("rejects transfer with wrong PIN", () => {
        document.getElementById("receiverName").value = "x";
        document.getElementById("transferAmount").value = "100";
        document.getElementById("transferPin").value = "0000";

        mod.transferMoney();

        expect(window.alert).toHaveBeenCalledWith("Incorrect PIN");
        expect(mod.getState().currentUser.balance).toBe(20000);
    });

    test("rejects transfer exceeding balance", () => {
        document.getElementById("receiverName").value = "x";
        document.getElementById("transferAmount").value = "99999";
        document.getElementById("transferPin").value = "3333";

        mod.transferMoney();

        expect(window.alert).toHaveBeenCalledWith("Insufficient Balance");
        expect(mod.getState().currentUser.balance).toBe(20000);
    });
});

// ───────────────────────── SECTION SWITCHING ─────────────────────────

describe("showSection", () => {
    test("activates the requested section and deactivates others", () => {
        const mod = loadScript();

        mod.showSection("transfer");

        expect(
            document.getElementById("transfer").classList.contains("active")
        ).toBe(true);
        expect(
            document.getElementById("home").classList.contains("active")
        ).toBe(false);
    });
});

// ───────────────────────── SHOW LOGIN / REGISTER ─────────────────────────

describe("showLogin / showRegister", () => {
    test("showLogin reveals login box and hides register box", () => {
        const mod = loadScript();

        mod.showLogin();

        expect(
            document.getElementById("loginBox").classList.contains("hidden")
        ).toBe(false);
        expect(
            document.getElementById("registerBox").classList.contains("hidden")
        ).toBe(true);
    });

    test("showRegister reveals register box and hides login box", () => {
        const mod = loadScript();

        mod.showRegister();

        expect(
            document.getElementById("registerBox").classList.contains("hidden")
        ).toBe(false);
        expect(
            document.getElementById("loginBox").classList.contains("hidden")
        ).toBe(true);
    });
});

// ───────────────────────── SAVE USERS ─────────────────────────

describe("saveUsers", () => {
    test("persists current users array to localStorage", () => {
        const mod = loadScript();
        const testUsers = [{ username: "test", balance: 100 }];
        mod.setState({ users: testUsers });

        mod.saveUsers();

        expect(localStorage.setItem).toHaveBeenCalledWith(
            "users",
            JSON.stringify(testUsers)
        );
    });
});
