// Baseline dummy dataset structure
const initialData = [
    { id: 101, name: "Ahmed Khan", age: 65, condition: "Diabetes", Wheelchair: "unassigned" },
    { id: 102, name: "Fatima Ali", age: 72, condition: "Arthritis", Wheelchair: "unassigned" },
    { id: 103, name: "John Doe", age: 45, condition: "Healthy", Wheelchair: "unassigned" },
    { id: 104, name: "Alice Brown", age: 80, condition: "Cardiac Arrhythmia", Wheelchair: "unassigned" },
    { id: 105, name: "David Smith", age: 68, condition: "Mobility Impairment", Wheelchair: "unassigned" }
];

// Current state holder
let currentData = [...initialData];

// Instantiate the standalone rule engine
const ruleEngine = new RuleEngine();

/**
 * Re-render the table with the dataset
 */
function renderTable(data) {
    const tbody = document.querySelector("#patients-table tbody");
    tbody.innerHTML = "";

    data.forEach(patient => {
        const tr = document.createElement("tr");

        // Safely pull the status accounting for possible user capitalization typos in their uploaded Rule File
        const statusVal = patient.wheelchair || patient.Wheelchair || 'unassigned';
        const isAssigned = statusVal.toLowerCase() === 'assigned';
        const statusClass = isAssigned ? 'status-assigned' : 'status-unassigned';

        // Optional svg icons inside the badge
        const icon = isAssigned
            ? `<svg width="12" height="12" fill="currentColor" viewBox="0 0 16 16"><path d="M12.736 3.97a.733.733 0 0 1 1.047 0c.286.289.29.756.01 1.05L7.88 12.01a.733.733 0 0 1-1.065.02L3.217 8.384a.757.757 0 0 1 0-1.06.733.733 0 0 1 1.047 0l2.522 2.52 5.95-6.075z"/></svg>`
            : `<svg width="10" height="10" fill="currentColor" viewBox="0 0 16 16"><path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z"/></svg>`;

        tr.innerHTML = `
            <td>#${patient.id}</td>
            <td style="font-weight: 500;">${patient.name}</td>
            <td>${patient.age}</td>
            <td>${patient.condition}</td>
            <td><span class="status-badge ${statusClass}">${icon} ${statusVal}</span></td>
        `;
        tbody.appendChild(tr);
    });
}

// Listen to file uploads
document.getElementById('file-upload').addEventListener('change', function (e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (evt) {
        const ruleContents = evt.target.result;

        // Reflect code on UI
        document.getElementById('rule-preview').textContent = ruleContents;

        // Parse the rules with external engine
        ruleEngine.clearRules();
        ruleEngine.parse(ruleContents);

        // Print parsed rules to console to show structural correctness!
        console.log("Parsed AST by RuleEngine:", ruleEngine.getRules());

        // Execute rule payload
        const updatedData = ruleEngine.applyRules(initialData); // Use initialData to compute fresh

        // Reflect table
        renderTable(updatedData);
        currentData = updatedData;
    };

    // Read the file as normal string text
    reader.readAsText(file);
});

// Reset logic
document.getElementById('reset-btn').addEventListener('click', () => {
    currentData = [...initialData];
    ruleEngine.clearRules();

    document.getElementById('rule-preview').textContent = "No rule uploaded yet. Waiting for input...";
    document.getElementById('file-upload').value = ""; // Clear file picker

    renderTable(currentData);
});

// Run initial mount
renderTable(currentData);
