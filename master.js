        // ATM System State
        let currentUser = null;
        let currentPin = '';
        
        // Sample user data (in real system, this would be from a secure database)
        const users = {
            '1234567890123456': {
                pin: '1234',
                name: 'Eyad Gamal',
                balance: 2547.85,
                accountNumber: '****9935',
                transactions: [
                    { type: 'Withdrawal', amount: -200, date: '2025-08-10 14:30', location: 'ATM #1001' },
                    { type: 'Deposit', amount: 500, date: '2025-08-09 10:15', location: 'ATM #1001' },
                    { type: 'Withdrawal', amount: -100, date: '2025-08-08 16:45', location: 'ATM #1002' }
                ]
            },
            '9876543210987654': {
                pin: '6789',
                name: 'Mohammad Allam',
                balance: 9234.50,
                accountNumber: '****56789',
                transactions: [
                    { type: 'Transfer Out', amount: -300, date: '2025-08-11 09:20', location: 'Online' },
                    { type: 'Deposit', amount: 1000, date: '2025-08-10 11:30', location: 'Branch' }
                ]
            }
        };

        // Screen Management
        function showScreen(screenId) {
            const screens = ['welcome-screen', 'login-screen', 'menu-screen', 'transaction-screen', 'receipt-screen'];
            screens.forEach(screen => {
                document.getElementById(screen).classList.add('hidden');
            });
            
            // Hide loading screen immediately when showing another screen
            const loadingScreen = document.getElementById('loading-screen');
            if (loadingScreen) {
                loadingScreen.classList.add('hidden');
            }
            
            const targetScreen = document.getElementById(screenId);
            if (targetScreen) {
                targetScreen.classList.remove('hidden');
                // Trigger animation
                targetScreen.style.animation = 'none';
                setTimeout(() => {
                    targetScreen.style.animation = 'fadeInUp 0.8s ease-out';
                }, 10);
            }
        }

        function showLoadingScreen(duration = 1500) {
            // Hide all other screens first
            const screens = ['welcome-screen', 'login-screen', 'menu-screen', 'transaction-screen', 'receipt-screen'];
            screens.forEach(screen => {
                document.getElementById(screen).classList.add('hidden');
            });
            
            // Show loading screen
            const loadingScreen = document.getElementById('loading-screen');
            loadingScreen.classList.remove('hidden');
            
            return new Promise(resolve => {
                setTimeout(() => {
                    loadingScreen.classList.add('hidden');
                    resolve();
                }, duration);
            });
        }

        // Login Functions
        function showLoginScreen() {
            document.getElementById('card-number').value = '1234-5678-9012-3456';
            currentPin = '';
            document.getElementById('pin-input').value = '';
            document.getElementById('login-error').classList.add('hidden');
            showScreen('login-screen');
        }

        function addDigit(digit) {
            if (currentPin.length < 4) {
                currentPin += digit;
                document.getElementById('pin-input').value = '*'.repeat(currentPin.length);
            }
        }

        function clearPin() {
            currentPin = '';
            document.getElementById('pin-input').value = '';
        }

        async function submitPin() {
            if (currentPin.length !== 4) {
                showError('Please enter a 4-digit PIN');
                return;
            }

            await showLoadingScreen(1500);

            const cardNumber = document.getElementById('card-number').value.replace(/-/g, '');
            const user = users[cardNumber];

            if (user && user.pin === currentPin) {
                currentUser = user;
                showMenuScreen();
            } else {
                showError('Invalid PIN. Please try again.');
                clearPin();
                showScreen('login-screen');
            }
        }

        function showError(message) {
            const errorDiv = document.getElementById('login-error');
            errorDiv.textContent = message;
            errorDiv.classList.remove('hidden');
        }

        // Main Menu
        function showMenuScreen() {
            if (currentUser) {
                document.getElementById('user-info').innerHTML = `
                    Welcome, <strong>${currentUser.name}</strong><br>
                    Account: ${currentUser.accountNumber}
                `;
            }
            showScreen('menu-screen');
        }

        // Transaction Functions
        function showBalanceScreen() {
            const content = `
                <div class="welcome-title">Account Balance</div>
                <div class="balance-display">
                    <div class="balance-label">Current Balance</div>
                    <div class="balance-amount">$${currentUser.balance.toFixed(2)}</div>
                </div>
                <div style="text-align: center; color: #bdc3c7;">
                    Account: ${currentUser.accountNumber}<br>
                    Available Balance: $${currentUser.balance.toFixed(2)}
                </div>
            `;
            document.getElementById('transaction-content').innerHTML = content;
            showScreen('transaction-screen');
        }

        function showWithdrawScreen() {
            const content = `
                <div class="welcome-title">Withdraw Cash</div>
                <div class="balance-display">
                    <div class="balance-label">Available Balance</div>
                    <div class="balance-amount">$${currentUser.balance.toFixed(2)}</div>
                </div>
                <div class="menu-buttons">
                    <button class="btn btn-success" onclick="withdraw(20)">$20</button>
                    <button class="btn btn-success" onclick="withdraw(40)">$40</button>
                    <button class="btn btn-success" onclick="withdraw(60)">$60</button>
                    <button class="btn btn-success" onclick="withdraw(80)">$80</button>
                    <button class="btn btn-success" onclick="withdraw(100)">$100</button>
                    <button class="btn btn-success" onclick="withdraw(200)">$200</button>
                </div>
                <div style="margin-top: 20px;">
                    <div class="input-group">
                        <label>Other Amount:</label>
                        <input type="number" id="custom-amount" placeholder="Enter amount" min="10" max="500" step="10">
                    </div>
                    <div style="text-align: center;">
                        <button class="btn btn-primary" onclick="withdrawCustom()">Withdraw</button>
                    </div>
                </div>
            `;
            document.getElementById('transaction-content').innerHTML = content;
            showScreen('transaction-screen');
        }

        async function withdraw(amount) {
            if (amount > currentUser.balance) {
                alert('Insufficient funds. Your current balance is $' + currentUser.balance.toFixed(2));
                return;
            }

            await showLoadingScreen(2000);

            currentUser.balance -= amount;
            const transaction = {
                type: 'Withdrawal',
                amount: -amount,
                date: new Date().toLocaleString(),
                location: 'ATM #1001'
            };
            currentUser.transactions.unshift(transaction);

            showReceipt({
                type: 'Cash Withdrawal',
                amount: amount,
                newBalance: currentUser.balance,
                transaction: transaction
            });
        }

        function withdrawCustom() {
            const amount = parseFloat(document.getElementById('custom-amount').value);
            if (!amount || amount < 10 || amount > 500) {
                alert('Please enter an amount between $10 and $500');
                return;
            }
            withdraw(amount);
        }

        function showDepositScreen() {
            const content = `
                <div class="welcome-title">Deposit Cash</div>
                <div class="balance-display">
                    <div class="balance-label">Current Balance</div>
                    <div class="balance-amount">$${currentUser.balance.toFixed(2)}</div>
                </div>
                <div style="margin-top: 20px;">
                    <div class="input-group">
                        <label>Deposit Amount:</label>
                        <input type="number" id="deposit-amount" placeholder="Enter amount to deposit" min="1" step="0.01">
                    </div>
                    <div style="text-align: center;">
                        <button class="btn btn-success" onclick="deposit()">Deposit Cash</button>
                    </div>
                </div>
                <div style="margin-top: 20px; padding: 15px; background: #34495e; border-radius: 8px; color: #bdc3c7; font-size: 14px;">
                    📝 Please insert cash into the deposit slot and enter the amount above.
                </div>
            `;
            document.getElementById('transaction-content').innerHTML = content;
            showScreen('transaction-screen');
        }

        async function deposit() {
            const amount = parseFloat(document.getElementById('deposit-amount').value);
            if (!amount || amount <= 0) {
                alert('Please enter a valid deposit amount');
                return;
            }

            await showLoadingScreen(2000);

            currentUser.balance += amount;
            const transaction = {
                type: 'Deposit',
                amount: amount,
                date: new Date().toLocaleString(),
                location: 'ATM #1001'
            };
            currentUser.transactions.unshift(transaction);

            showReceipt({
                type: 'Cash Deposit',
                amount: amount,
                newBalance: currentUser.balance,
                transaction: transaction
            });
        }

        function showTransferScreen() {
            const content = `
                <div class="welcome-title">Transfer Money</div>
                <div class="balance-display">
                    <div class="balance-label">Available Balance</div>
                    <div class="balance-amount">$${currentUser.balance.toFixed(2)}</div>
                </div>
                <div style="margin-top: 20px;">
                    <div class="input-group">
                        <label>Transfer To (Account Number):</label>
                        <input type="text" id="transfer-account" placeholder="Enter recipient account number">
                    </div>
                    <div class="input-group">
                        <label>Transfer Amount:</label>
                        <input type="number" id="transfer-amount" placeholder="Enter amount to transfer" min="1" step="0.01">
                    </div>
                    <div style="text-align: center;">
                        <button class="btn btn-primary" onclick="transfer()">Transfer Money</button>
                    </div>
                </div>
            `;
            document.getElementById('transaction-content').innerHTML = content;
            showScreen('transaction-screen');
        }

        async function transfer() {
            const account = document.getElementById('transfer-account').value;
            const amount = parseFloat(document.getElementById('transfer-amount').value);

            if (!account || account.length < 10) {
                alert('Please enter a valid account number');
                return;
            }

            if (!amount || amount <= 0) {
                alert('Please enter a valid transfer amount');
                return;
            }

            if (amount > currentUser.balance) {
                alert('Insufficient funds. Your current balance is $' + currentUser.balance.toFixed(2));
                return;
            }

            await showLoadingScreen(2500);

            currentUser.balance -= amount;
            const transaction = {
                type: 'Transfer Out',
                amount: -amount,
                date: new Date().toLocaleString(),
                location: 'ATM #1001',
                recipient: account.slice(-4)
            };
            currentUser.transactions.unshift(transaction);

            showReceipt({
                type: 'Money Transfer',
                amount: amount,
                newBalance: currentUser.balance,
                transaction: transaction,
                recipient: account
            });
        }

        function showHistoryScreen() {
            let historyHTML = '<div class="welcome-title">Transaction History</div>';
            
            if (currentUser.transactions.length === 0) {
                historyHTML += '<p style="text-align: center; color: #bdc3c7;">No transactions found</p>';
            } else {
                historyHTML += '<div class="transaction-history">';
                currentUser.transactions.slice(0, 10).forEach(transaction => {
                    const amountClass = transaction.amount > 0 ? '#2ecc71' : '#e74c3c';
                    const amountPrefix = transaction.amount > 0 ? '+' : '';
                    
                    historyHTML += `
                        <div class="transaction-item">
                            <div>
                                <div class="transaction-type">${transaction.type}</div>
                                <div class="transaction-date">${transaction.date}</div>
                            </div>
                            <div class="transaction-amount" style="color: ${amountClass}">
                                ${amountPrefix}$${Math.abs(transaction.amount).toFixed(2)}
                            </div>
                        </div>
                    `;
                });
                historyHTML += '</div>';
            }

            document.getElementById('transaction-content').innerHTML = historyHTML;
            showScreen('transaction-screen');
        }

        function showReceipt(receiptData) {
            const receiptHTML = `
                <div class="receipt">
                    <div class="receipt-header">
                        🏦 SECUREBANK ATM<br>
                        TRANSACTION RECEIPT
                    </div>
                    <div class="receipt-item">
                        <span>Date/Time:</span>
                        <span>${new Date().toLocaleString()}</span>
                    </div>
                    <div class="receipt-item">
                        <span>Transaction:</span>
                        <span>${receiptData.type}</span>
                    </div>
                    <div class="receipt-item">
                        <span>Account:</span>
                        <span>${currentUser.accountNumber}</span>
                    </div>
                    ${receiptData.recipient ? `
                    <div class="receipt-item">
                        <span>To Account:</span>
                        <span>****${receiptData.recipient.slice(-4)}</span>
                    </div>
                    ` : ''}
                    <div class="receipt-item">
                        <span>Amount:</span>
                        <span>$${receiptData.amount.toFixed(2)}</span>
                    </div>
                    <hr style="margin: 15px 0; border: 1px dashed #95a5a6;">
                    <div class="receipt-item">
                        <span>New Balance:</span>
                        <span><strong>$${receiptData.newBalance.toFixed(2)}</strong></span>
                    </div>
                    <div style="text-align: center; margin-top: 15px; font-size: 12px; color: #7f8c8d;">
                        Thank you for using SecureBank ATM<br>
                        ATM ID: #1001 | Terminal: 001
                    </div>
                </div>
            `;
            
            document.getElementById('receipt-content').innerHTML = receiptHTML;
            showScreen('receipt-screen');
        }

        // Logout Functions
        function logout() {
            currentUser = null;
            currentPin = '';
            showScreen('welcome-screen');
        }

        function cancelTransaction() {
            logout();
        }

        // Initialize ATM
        document.addEventListener('DOMContentLoaded', function() {
            showScreen('welcome-screen');
        });