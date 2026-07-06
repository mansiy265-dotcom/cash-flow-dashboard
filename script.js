let salary = 0;
let expenses = [];
let expenseChart = null;

const salaryForm = document.getElementById("salaryForm");
const expenseForm = document.getElementById("expenseForm");

const salaryInput = document.getElementById("salaryInput");
const expenseName = document.getElementById("expenseName");
const expenseAmount = document.getElementById("expenseAmount");

const salaryDisplay = document.getElementById("salaryDisplay");
const expenseDisplay = document.getElementById("expenseDisplay");
const balanceDisplay = document.getElementById("balanceDisplay");

const expenseTableBody = document.getElementById("expenseTableBody");
const errorMessage = document.getElementById("errorMessage");
const warningMessage = document.getElementById("warningMessage");

function formatMoney(amount) {
  return `₹${Number(amount).toLocaleString("en-IN")}`;
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.add("show");

  setTimeout(() => {
    errorMessage.textContent = "";
    errorMessage.classList.remove("show");
  }, 2500);
}

function getTotalExpenses() {
  return expenses.reduce((total, expense) => total + expense.amount, 0);
}

function getBalance() {
  return salary - getTotalExpenses();
}

function saveData() {
  localStorage.setItem("salary", JSON.stringify(salary));
  localStorage.setItem("expenses", JSON.stringify(expenses));
}

function loadData() {
  const savedSalary = localStorage.getItem("salary");
  const savedExpenses = localStorage.getItem("expenses");

  salary = savedSalary ? JSON.parse(savedSalary) : 0;
  expenses = savedExpenses ? JSON.parse(savedExpenses) : [];
}

function renderExpenseTable() {
  expenseTableBody.innerHTML = "";

  if (expenses.length === 0) {
    expenseTableBody.innerHTML = `
      <tr class="empty-row">
        <td colspan="3">No expenses added yet.</td>
      </tr>
    `;
    return;
  }

  expenses.forEach((expense) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${expense.name}</td>
      <td>${formatMoney(expense.amount)}</td>
      <td>
        <button class="delete-btn" onclick="deleteExpense(${expense.id})">
          <i class="fa-solid fa-trash"></i>
        </button>
      </td>
    `;

    expenseTableBody.appendChild(row);
  });
}

function updateWarning() {
  const balance = getBalance();

  warningMessage.textContent = "";
  warningMessage.classList.remove("show");
  balanceDisplay.classList.remove("low-balance");

  if (salary > 0 && balance < salary * 0.1) {
    warningMessage.textContent = "Warning: Your remaining balance is less than 10% of your salary.";
    warningMessage.classList.add("show");
    balanceDisplay.classList.add("low-balance");
  }
}

function updateChart() {
  const ctx = document.getElementById("expenseChart");
  const totalExpenses = getTotalExpenses();
  const balance = Math.max(getBalance(), 0);

  if (expenseChart !== null) {
    expenseChart.destroy();
  }

  expenseChart = new Chart(ctx, {
    type: "pie",
    data: {
      labels: ["Remaining Balance", "Total Expenses"],
      datasets: [
        {
          data: [balance, totalExpenses],
          backgroundColor: ["#A3E635","#14B8A6"],
          borderColor: "#0f172a",
          borderWidth: 2
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          labels: {
            color: "#e2e8f0"
          }
        }
      }
    }
  });
}

function renderUI() {
  const totalExpenses = getTotalExpenses();
  const balance = getBalance();

  salaryDisplay.textContent = formatMoney(salary);
  expenseDisplay.textContent = formatMoney(totalExpenses);
  balanceDisplay.textContent = formatMoney(balance);

  renderExpenseTable();
  updateWarning();
  updateChart();
}

salaryForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const salaryValue = Number(salaryInput.value);

  if (salaryInput.value.trim() === "") {
    showError("Please enter your salary.");
    return;
  }

  if (salaryValue <= 0) {
    showError("Salary must be greater than 0.");
    return;
  }

  salary = salaryValue;
  salaryInput.value = "";

  saveData();
  renderUI();
});

expenseForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const name = expenseName.value.trim();
  const amount = Number(expenseAmount.value);

  if (name === "" || expenseAmount.value.trim() === "") {
    showError("Please enter expense name and amount.");
    return;
  }

  if (amount <= 0) {
    showError("Expense amount must be greater than 0.");
    return;
  }

  const newExpense = {
    id: Date.now(),
    name: name,
    amount: amount
  };

  expenses.push(newExpense);

  expenseName.value = "";
  expenseAmount.value = "";

  saveData();
  renderUI();
});

function deleteExpense(id) {
  expenses = expenses.filter((expense) => expense.id !== id);

  saveData();
  renderUI();
}

loadData();
renderUI();                                             
