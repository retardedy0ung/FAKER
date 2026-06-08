const {faker} = require("@faker-js/faker");
const express = require("express");
const {id:uuidv4} = require("uuid");
const path=require("path")
const mysql=require("mysql2");
const session=require("express-session");
const merthodoverride=require("method-override");
const { connection } = require("mongoose");
let app = express();
app.use(merthodoverride("_method"));
app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.static(path.join(__dirname,"public")))
app.use(session({
    secret:"mysecretkey",
    resave:false,
    saveUninitialized:true
}))
const connecton=mysql.createConnection({
    host:'127.0.0.1',
    user:'root',
    database:'college',
    password:'mynameisreyotheboss'
    
})
let randomusers=()=>{return[
faker.string.uuid(),
faker.person.fullName(),
faker.internet.email(),
faker.internet.password()
]};


app.get("/",(req,res)=>{
    let q="select count(*) as total from person";
    
try{connecton.query(q,(err,result)=>{
    if(err) throw err;
    console.log(result);
    res.render("home.ejs",{result:result[0].total});

})}
catch(err){
console.log(err);
}

  
  
})
app.get("/manager/create",((req,res)=>{
    res.render("createpage.ejs");
}))
app.post("/manager/create",(req,res)=>{
    let {managername,email}=req.body;
    let managerdata={managername,email};
    let mq1=`insert into manager set ?`;
    try{
        connecton.query(mq1,managerdata,(err,result)=>{
            if(err) throw err;
            console.log(result);
            res.redirect("/manager/login");
        })
    }
    catch(err){
        console.log(err);
    }
})
app.get("/manager/login",(req,res)=>{
    res.render("loginpage.ejs",{err:null});
})
app.post("/manager/login",(req,res)=>{
    let password=req.body.password;
    let {managername,email}=req.body;
    
   
    if(password==='manager'){
      req.session.managerdata={managername,email};
      res.redirect("/user");
    }
    else{
          let err="wrong password";
          res.render("loginpage.ejs",{err});
    }
      
})
app.get("/user",(req,res)=>{
    let q="select* from person";
    
try{connecton.query(q,(err,result)=>{
    if(err) throw err;
    console.log(result);
    res.render("show.ejs",{result, managerdata:req.session.managerdata});

})}
catch(err){
console.log(err);
}

  
  
})
app.get("/user/:id/edit",(req,res)=>{
    let {id}=req.params;
  let q=`select * from person where id='${id}'`
  try{connecton.query(q,(err,result)=>{
    if(err) throw err;
    console.log(result);
     req.session.user=result[0]
    res.render("edit.ejs",{user:req.session.user,errr:null});

})}
catch(err){
console.log(err);
}


})
app.patch("/user/:id",(req,res)=>{
    let {id:formid}=req.params;
    let {username:newusername}=req.body;
    let {password}=req.body;
    let q=`select * from person where id='${formid}'`
   try{connecton.query(q,(err,result)=>{
    if(err) throw err; 
    console.log(result);
    let user=result[0]
    if(password!=user.password){
        let errr="wrong password";
        res.render("edit.ejs",{user:req.session.user,errr:errr})
    }else{
        let q1=`update person set username='${newusername}' where id='${formid}'`;
        connecton.query(q1,(err,result)=>{
            try{ if(err) throw err;
            console.log(result);
          
            res.redirect("/user")}
    catch(err){
        console.log(err);
    }
           
        })
    }
   
   

})}
catch(err){
console.log(err);
}
    

})
app.get("/user/add",(req,res)=>{
    res.render("add.ejs")
})
app.post("/user/add",(req,res)=>{
let id=faker.string.uuid();
   let {username,email,password}=req.body;
    let newuser={id,username,email,password}; 
    let q3=`insert into person set ?`;
    try{
        connecton.query(q3,newuser,(err,result)=>{
            if(err) throw err;
            console.log(result);
           
            res.redirect("/user");
        })
    } catch(err){
console.log(err);
    }
})


app.delete("/user/:id/delete",(req,res)=>{
    let {id:deleteid}=req.params;
    let q4=`delete from person where id = ?`;
    try{
        connecton.query(q4,[deleteid],(err,result)=>{
            if(err) throw err;
            console.log(result);
            res.redirect("/user");
        })
    }catch(err){
        console.log(err);
    }
    
})


app.post("/search",(req,res)=>{
    let {name}=req.body;
    let q=`select*from person where username=?`;
    try{
        connecton.query(q,[name],(err,result)=>{
            if(err) throw err;
            let search=result;
            res.render("search.ejs",{search})
        })
    }catch (err){
        console.log(err);
    }
})

app.listen("8000",()=>{
    console.log("server started");
})



