
// Mocking the merge logic from store.ts
const mergeProducts = (currentProducts, newProducts) => {
    const productMap = new Map(currentProducts.map(p => [p.sku, p]));

    newProducts.forEach(newP => {
        const existingP = productMap.get(newP.sku);
        if (existingP) {
            productMap.set(newP.sku, {
                ...existingP,
                name: newP.name || existingP.name,
                mainProductName: newP.mainProductName || existingP.mainProductName,
                color: newP.color || existingP.color,
                size: newP.size || existingP.size,
                fabricCode: newP.fabricCode || existingP.fabricCode,
                consumption: newP.consumption || existingP.consumption
            });
        } else {
            productMap.set(newP.sku, newP);
        }
    });

    return Array.from(productMap.values());
};

// Test Data
const current = [
    { sku: '123', name: 'Old Name', mainProductName: '', color: '', size: '', fabricCode: 'F1', consumption: 1 }
];

const incoming = [
    { sku: '123', name: '', mainProductName: 'New Main', color: 'Red', size: 'M', fabricCode: '', consumption: 0 }, // Should merge
    { sku: '456', name: 'New Item', mainProductName: 'Item 2', color: 'Blue', size: 'L', fabricCode: 'F2', consumption: 2 } // Should add
];

const result = mergeProducts(current, incoming);

console.log(JSON.stringify(result, null, 2));

// Assertions
const p1 = result.find(p => p.sku === '123');
if (p1.name === 'Old Name' && p1.mainProductName === 'New Main' && p1.color === 'Red') {
    console.log('PASS: Merge logic preserved existing name and updated new fields.');
} else {
    console.log('FAIL: Merge logic incorrect for existing item.');
}

const p2 = result.find(p => p.sku === '456');
if (p2 && p2.name === 'New Item') {
    console.log('PASS: New item added.');
} else {
    console.log('FAIL: New item not added.');
}
