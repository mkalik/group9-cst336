/*
lets the user switch what form they are filling out by hiding the unused one and showing the active one
*/

document.querySelector("#createAccountButton").addEventListener("click", showAccCreate);
document.querySelector("#loginButton").addEventListener("click", showLogin);

let loginForm = document.querySelector("#login");
let createForm = document.querySelector("#createAccount");

let loginButton = document.querySelector("#loginButton");
let createButton = document.querySelector("#createAccountButton");

function showAccCreate(){
    createForm.hidden = false;
	loginForm.hidden = true;

    loginButton.hidden = false;
	createButton.hidden = true;
}

function showLogin(){
    loginForm.hidden = false;
	createForm.hidden = true;

    createButton.hidden = false;
	loginButton.hidden = true;
}