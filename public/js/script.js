let quoteButton = document
	.querySelector('#quoteButton')
	.addEventListener('click', getQuote);

let quoteBox = document.getElementById('quoteBox');
let quoteAuthor = document.getElementById('quoteAuthor');
let quoteArea = document.getElementById('quoteArea');
let holidayArea = document.getElementById('publicHoliday');

// let holidayButton = document
// 	.getElementById('publicHoliday')
// 	.addEventListener('click', getHoliday);

async function getQuote() {
	console.log('clicked');
	let res = await fetch('/api/quotes');
	let body = await res.json();
	let newQuote = body.quote;
	console.log(newQuote.quote);
	quoteArea.hidden = false;
	quoteBox.innerText = '';
	quoteAuthor.innerText = '';
	quoteBox.innerText = `"${newQuote.quote}"`;
	quoteAuthor.innerText = newQuote.author;
}

async function getHoliday() {
	let res = await fetch('api/publicHoliday');
	let body = await res.json();
	let holiday = body.Holiday;
	console.log(holiday);

	let text =
		'public_holiday_name' in holiday
			? `Its ${holiday.public_holiday_name} Go celebrate!`
			: `Unfortunately it is not a holiday so its a work day`;

	console.log(body);
	holidayArea.innerText = text;
}

getHoliday();
