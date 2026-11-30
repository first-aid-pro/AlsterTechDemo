const productDetails = Array.from(document.querySelectorAll('.product-detail'));
const pageHeading = document.querySelector('.site-page-header h1');
const pageDescription = document.querySelector('.site-page-header > p:last-child');
const defaultPageTitle = document.title;
const defaultHeading = pageHeading ? pageHeading.textContent : '';
const defaultDescription = pageDescription ? pageDescription.textContent : '';

function showSelectedProduct() {
    const productId = window.location.hash.slice(1);
    const selectedProduct = productDetails.find(product => product.id === productId);

    productDetails.forEach(product => {
        product.classList.toggle('hidden', Boolean(selectedProduct) && product !== selectedProduct);
    });

    if (selectedProduct) {
        const productName = selectedProduct.querySelector('h2').textContent;
        document.title = `${productName} | AlsterTech`;
        if (pageHeading) pageHeading.textContent = productName;
        if (pageDescription) pageDescription.textContent = 'Hier findest du weitere Informationen zu diesem Angebot.';
    } else {
        document.title = defaultPageTitle;
        if (pageHeading) pageHeading.textContent = defaultHeading;
        if (pageDescription) pageDescription.textContent = defaultDescription;
    }
}

window.addEventListener('hashchange', showSelectedProduct);
showSelectedProduct();
