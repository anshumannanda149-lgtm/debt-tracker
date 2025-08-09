// ====== Debt Tracker Script ======

// DOM Elements
const debtsBody = document.getElementById("debts-body");
const totalDebtDisplay = document.getElementById("summary-total");
const modal = document.getElementById("modal");
const btnAdd = document.getElementById("btn-add");
const btnClear = document.getElementById("btn-clear");
const modalCancel = document.getElementById("modal-cancel");
const modalSave = document.getElementById("modal-save");

// Form inputs
const inpType = document.getElementById("inp-type");
const inpClass = document.getElementById("inp-class");
const inpAmount = document.getElementById("inp-amount");
const inpInterest = document.getElementById("inp-interest");
const inpPaid = document.getElementById("inp-paid");
const inpDue = document.getElementById("inp-due");

let debts = [];
let barChart, pieChart;

// ====== Load Saved Data or Sample Data ======
function loadData() {
    const saved = localStorage.getItem("debts");
    if (saved) {
        debts = JSON.parse(saved);
    } else {
        debts = [
            { type: "Home Loan", amount: 2000000, interest: 7.2, paid: 500000, due: "2035-12-31", class: "good" },
            { type: "Car Loan", amount: 800000, interest: 9.5, paid: 300000, due: "2027-06-15", class: "bad" },
            { type: "Education Loan", amount: 600000, interest: 6.5, paid: 200000, due: "2030-03-01", class: "good" },
            { type: "Credit Card", amount: 150000, interest: 18, paid: 20000, due: "2025-09-10", class: "bad" }
        ];
        saveData();
    }
}

// ====== Save to Local Storage ======
function saveData() {
    localStorage.setItem("debts", JSON.stringify(debts));
}

// ====== Render Table ======
function renderTable() {
    debtsBody.innerHTML = "";
    let total = 0;
    debts.forEach((debt, index) => {
        const balance = debt.amount - debt.paid;
        total += balance;

        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td contenteditable="true" onblur="updateDebt(${index}, 'type', this.innerText)">${debt.type}</td>
            <td contenteditable="true" onblur="updateDebt(${index}, 'amount', this.innerText)">${debt.amount}</td>
            <td contenteditable="true" onblur="updateDebt(${index}, 'interest', this.innerText)">${debt.interest}</td>
            <td contenteditable="true" onblur="updateDebt(${index}, 'paid', this.innerText)">${debt.paid}</td>
            <td>₹${balance.toLocaleString()}</td>
            <td contenteditable="true" onblur="updateDebt(${index}, 'due', this.innerText)">${debt.due}</td>
            <td contenteditable="true" onblur="updateDebt(${index}, 'class', this.innerText)">${debt.class}</td>
            <td><button onclick="removeDebt(${index})">❌</button></td>
        `;
        debtsBody.appendChild(tr);
    });

    totalDebtDisplay.innerText = `Total Debt: ₹${total.toLocaleString()}`;
    renderCharts();
}

// ====== Update Debt ======
function updateDebt(index, field, value) {
    if (["amount", "interest", "paid"].includes(field)) {
        debts[index][field] = parseFloat(value) || 0;
    } else {
        debts[index][field] = value;
    }
    saveData();
    renderTable();
}

// ====== Remove Debt ======
function removeDebt(index) {
    debts.splice(index, 1);
    saveData();
    renderTable();
}

// ====== Add Debt ======
function openModal() {
    modal.style.display = "flex";
}
function closeModal() {
    modal.style.display = "none";
    inpType.value = "";
    inpClass.value = "bad";
    inpAmount.value = "";
    inpInterest.value = "";
    inpPaid.value = "";
    inpDue.value = "";
}
function saveDebt() {
    debts.push({
        type: inpType.value || "Unnamed Debt",
        class: inpClass.value,
        amount: parseFloat(inpAmount.value) || 0,
        interest: parseFloat(inpInterest.value) || 0,
        paid: parseFloat(inpPaid.value) || 0,
        due: inpDue.value || ""
    });
    saveData();
    renderTable();
    closeModal();
}

// ====== Clear All ======
function clearAll() {
    if (confirm("Clear all debts?")) {
        debts = [];
        saveData();
        renderTable();
    }
}

// ====== Render Charts ======
function renderCharts() {
    const goodTotal = debts.filter(d => d.class.toLowerCase() === "good").reduce((sum, d) => sum + (d.amount - d.paid), 0);
    const badTotal = debts.filter(d => d.class.toLowerCase() === "bad").reduce((sum, d) => sum + (d.amount - d.paid), 0);

    if (barChart) barChart.destroy();
    if (pieChart) pieChart.destroy();

    barChart = new Chart(document.getElementById("barChart"), {
        type: "bar",
        data: {
            labels: ["Good Debt", "Bad Debt"],
            datasets: [{
                label: "Amount (₹)",
                data: [goodTotal, badTotal],
                backgroundColor: ["#4cafef", "#ef5350"]
            }]
        }
    });

    pieChart = new Chart(document.getElementById("pieChart"), {
        type: "pie",
        data: {
            labels: debts.map(d => d.type),
            datasets: [{
                data: debts.map(d => d.amount - d.paid),
                backgroundColor: ["#4cafef", "#ef5350", "#ffb74d", "#81c784", "#9575cd", "#f06292"]
            }]
        }
    });
}

// ====== Event Listeners ======
btnAdd.addEventListener("click", openModal);
modalCancel.addEventListener("click", closeModal);
modalSave.addEventListener("click", saveDebt);
btnClear.addEventListener("click", clearAll);

// ====== Init ======
loadData();
renderTable();
