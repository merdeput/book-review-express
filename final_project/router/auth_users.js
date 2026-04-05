const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username)=>{
  if(users.find(user => user.username === username)){
    return false;
  }  return true;
}

const authenticatedUser = (username,password)=>{
  let validusers = users.filter((user) => {
    return (user.username === username && user.password === password)
  });
  if(validusers.length > 0){
    return true;
  } else {
    return false;
  }
}

//only registered users can login
regd_users.post("/login", (req,res) => {
  const {username, password} = req.body;
  if(!username || !password){
    return res.status(400).json({message: "Username and password are required"});
  }
  if(authenticatedUser(username, password)){
    let accessToken = jwt.sign({data: username}, "access", { expiresIn: 60 * 60 });
    req.session.authorization = {
      accessToken, username
    }
    return res.status(200).json({message: "User logged in successfully"});
  } else {
    return res.status(401).json({message: "Invalid username or password"});
  }
});

// Add a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
  const {username} = req.session.authorization;
  const {review} = req.body;
  const isbn = req.params.isbn;

  if(!review){
    return res.status(400).json({message: "Review is required"});
  }

  if(books[isbn]){
    if(!books[isbn].reviews){
      books[isbn].reviews = {};
    }
    books[isbn].reviews[username] = review;
    return res.status(200).json({message: "Review added successfully"});
  } else {
    return res.status(404).json({message: "Book with ISBN " + isbn + " not found"});
  }
});

regd_users.delete("/auth/review/:isbn", (req, res) => {
  const {username} = req.session.authorization;
  const isbn = req.params.isbn;

  if(books[isbn]){
    if(books[isbn].reviews && books[isbn].reviews[username]){
      delete books[isbn].reviews[username];
      return res.status(200).json({message: "Review deleted successfully"});
    } else {
      return res.status(404).json({message: "Review by user " + username + " not found for book with ISBN " + isbn});
    }
  } else {
    return res.status(404).json({message: "Book with ISBN " + isbn + " not found"});
  }
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
