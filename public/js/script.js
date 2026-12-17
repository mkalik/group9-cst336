let quoteButton = document
	.querySelector('#quoteButton')
	.addEventListener('click', getQuote);

let quoteBox = document.getElementById('quoteBox');

async function getQuote() {
	console.log('clicked');
	let res = await fetch('/api/quotes');
	let body = await res.json();
	let newQuote = body.quote;
	console.log(newQuote.quote);
	quoteBox.innerText = '';
	quoteBox.innerText = newQuote.quote;
}
