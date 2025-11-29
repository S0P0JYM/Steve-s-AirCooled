document.getElementById('darkModeToggle')?.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
});

// Customers
const customerForm = document.getElementById('customerForm');
const customerTable = document.getElementById('customerTable')?.querySelector('tbody');
customerForm?.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('name').value;
    const phone = document.getElementById('phone').value;
    let customers = JSON.parse(localStorage.getItem('customers') || '[]');
    customers.push({name, phone});
    localStorage.setItem('customers', JSON.stringify(customers));
    renderCustomers();
    customerForm.reset();
});
function renderCustomers() {
    if(!customerTable) return;
    const customers = JSON.parse(localStorage.getItem('customers') || '[]');
    customerTable.innerHTML = '';
    customers.forEach(c => customerTable.innerHTML += `<tr><td>${c.name}</td><td>${c.phone}</td></tr>`);
}
renderCustomers();

// Vehicles
const vehicleForm = document.getElementById('vehicleForm');
const vehicleTable = document.getElementById('vehicleTable')?.querySelector('tbody');
vehicleForm?.addEventListener('submit', e => {
    e.preventDefault();
    const vin = document.getElementById('vin').value;
    const make = document.getElementById('make').value;
    const model = document.getElementById('model').value;
    const year = document.getElementById('year').value;
    let vehicles = JSON.parse(localStorage.getItem('vehicles') || '[]');
    vehicles.push({vin, make, model, year});
    localStorage.setItem('vehicles', JSON.stringify(vehicles));
    renderVehicles();
    vehicleForm.reset();
});
function renderVehicles() {
    if(!vehicleTable) return;
    const vehicles = JSON.parse(localStorage.getItem('vehicles') || '[]');
    vehicleTable.innerHTML = '';
    vehicles.forEach(v => vehicleTable.innerHTML += `<tr><td>${v.vin}</td><td>${v.make}</td><td>${v.model}</td><td>${v.year}</td></tr>`);
}
renderVehicles();

// Parts
const partForm = document.getElementById('partForm');
const partTable = document.getElementById('partTable')?.querySelector('tbody');
partForm?.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('partName').value;
    const price = parseFloat(document.getElementById('partPrice').value);
    let parts = JSON.parse(localStorage.getItem('parts') || '[]');
    parts.push({name, price});
    localStorage.setItem('parts', JSON.stringify(parts));
    renderParts();
    partForm.reset();
});
function renderParts() {
    if(!partTable) return;
    const parts = JSON.parse(localStorage.getItem('parts') || '[]');
    partTable.innerHTML = '';
    parts.forEach(p => partTable.innerHTML += `<tr><td>${p.name}</td><td>$${p.price.toFixed(2)}</td></tr>`);
}
renderParts();

// Invoices
const invoiceForm = document.getElementById('invoiceForm');
const invoiceTable = document.getElementById('invoiceTable')?.querySelector('tbody');
invoiceForm?.addEventListener('submit', e => {
    e.preventDefault();
    const customer = document.getElementById('invoiceCustomer').value;
    const vehicle = document.getElementById('invoiceVehicle').value;
    const partsInput = document.getElementById('invoiceParts').value.split(',').map(s=>s.trim());
    const partsData = JSON.parse(localStorage.getItem('parts') || '[]');
    let total = 0;
    partsInput.forEach(p => {
        const part = partsData.find(x => x.name === p);
        if(part) total += part.price;
    });
    let invoices = JSON.parse(localStorage.getItem('invoices') || '[]');
    const id = 'INV' + Date.now();
    invoices.push({id, customer, vehicle, parts: partsInput.join(','), total});
    localStorage.setItem('invoices', JSON.stringify(invoices));
    renderInvoices();
    invoiceForm.reset();
});
function renderInvoices() {
    if(!invoiceTable) return;
    const invoices = JSON.parse(localStorage.getItem('invoices') || '[]');
    invoiceTable.innerHTML = '';
    invoices.forEach(inv => {
        const qrId = 'qr' + inv.id;
        invoiceTable.innerHTML += `<tr>
            <td>${inv.id}</td><td>${inv.customer}</td><td>${inv.vehicle}</td>
            <td>${inv.parts}</td><td>$${inv.total.toFixed(2)}</td>
            <td><div id="${qrId}"></div></td>
            <td><button class="printInvoiceBtn" data-id="${inv.id}">Print</button></td>
        </tr>`;
        new QRCode(document.getElementById(qrId), inv.id);
    });

    // Print buttons
    document.querySelectorAll('.printInvoiceBtn').forEach(btn => {
        btn.addEventListener('click', () => {
            const invoice = invoices.find(i => i.id === btn.dataset.id);
            const printWindow = window.open('', '', 'width=300,height=600');
            printWindow.document.write('<html><head><title>Invoice</title><style>body{font-family:monospace;}h2{text-align:center;}table{width:100%;}td{padding:3px;}</style></head><body>');
            printWindow.document.write(`<h2>Mechanic Shop</h2>`);
            printWindow.document.write(`<p>Invoice ID: ${invoice.id}</p>`);
            printWindow.document.write(`<p>Customer: ${invoice.customer}</p>`);
            printWindow.document.write(`<p>Vehicle: ${invoice.vehicle}</p>`);
            printWindow.document.write('<table><tr><th>Part</th><th>Price</th></tr>');
            invoice.parts.split(',').forEach(pname => {
                const part = JSON.parse(localStorage.getItem('parts')).find(x => x.name === pname);
                if(part) printWindow.document.write(`<tr><td>${part.name}</td><td>$${part.price.toFixed(2)}</td></tr>`);
            });
            printWindow.document.write(`<tr><td><b>Total</b></td><td><b>$${invoice.total.toFixed(2)}</b></td></tr>`);
            printWindow.document.write('</table></body></html>');
            printWindow.document.close();
            printWindow.print();
        });
    });
}
renderInvoices();