import express from 'express';
import mysql from 'mysql2/promise';
import bcrypt from 'bcrypt';
import session from 'express-session';

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));

//for Express to get values using POST method
app.use(express.urlencoded({extended:true}));

app.set('trust proxy', 1);
app.use(session({
    secret: 'keyboard cat',
	resave: false,
	saveUninitialized: true
}));

//setting up database connection pool
const pool = mysql.createPool({
    host: "fugfonv8odxxolj8.cbetxkdyhwsb.us-east-1.rds.amazonaws.com",
    user: "yqsgovfw0860996o",
    password: "vb5mqmztoqsfqsvd",
    database: "qagq21872litqmns",
    connectionLimit: 10,
    waitForConnections: true
});

function isAuthenticated(req, res, next){
    if(!req.session.currentUser){
        res.redirect('/login');
    }else{
        next();
    }
}

//routes
app.get('/', isAuthenticated, async(req, res) => {
    //need to update to show up to 4 instead of forcing 4
    let sql =   `SELECT *
			    FROM userTasks
                WHERE user_name=?
			    ORDER BY task_date ASC
			    LIMIT 4
		        `;
    const [rows] = await pool.query(sql,[req.session.currentUser]);
    res.render('index', {"taskList":rows});
});

app.get('/login', (req, res) => {
	res.render('login');
});

app.get('/logout', isAuthenticated, (req, res) => {
    req.session.destroy();
	res.redirect('/login');
});

app.post('/login', async(req, res) => {
    let username = req.body.userName;
    let password = req.body.userPassword;

    let sql =   `SELECT *
                FROM userinfo
                WHERE user_name=?
                `;
    const [rows] = await pool.query(sql,[username]);

    let passHash = "";
    if (rows.length > 0){
        passHash = rows[0].user_password;
    }

    let match = await bcrypt.compare(password, passHash);

    if(match){
        req.session.currentUser = username;
        //need to update to show up to 4 instead of forcing 4
        let sql =   `SELECT *
			    FROM userTasks
                WHERE user_name=?
			    ORDER BY task_date ASC
			    LIMIT 4
		        `;
        const [rows] = await pool.query(sql,[req.session.currentUser]);
        res.render('index', {"taskList":rows});
    } else {
        res.render('login', {"message": "Inccorect Username or Password!"});
    }
});
/*
app.post('/login', async (req, res) => {
	let body = await req.body;
	console.log(body);
	console.log(
		`user: ${req.body.user_name} | pass: ${req.body.user_password}`,
	);
	const valid_user = await query_db.getUser(req.body.user_name);
	console.log(valid_user);
	console.log(valid_user.count);
	if (valid_user.count < 1) {
		body.user_password = await bcrypt.hash(
			req.body.user_password,
			saltRounds,
		);
		const insertUser = await query_db.insertUser(body);
	} else {
		valid = await compareToHash(req.body.user_name, req.body.user_password);
		console.log(valid);
	}
	if (valid) {
		res.session.user_name = req.body.username;
	}
	res.redirect('/');
});
*/

app.get("/dbTest", async(req, res) => {
   try {
        const [rows] = await pool.query("SELECT CURDATE()");
        res.send(rows);
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error");
    }
});//dbTest

app.listen(3000, ()=>{
    console.log("Express server running")
})