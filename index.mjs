import express from "express";
import mysql from "mysql";

let sql = mysql.createConnection({
	host: "",
	user: "",
	password: "",
});

// sql.connect(function (error) {
// 	if (error) throw error;
// 	console.log("connected");
// });

const app = express();

app.set("view engine", "ejs");
app.use(express.static("public"));

//TODO: routes below
//
app.get("/", (req, res) => {
	res.render("index");
});
app.listen(3000, () => {
	console.log("server started");
});
