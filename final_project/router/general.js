const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();


public_users.post("/register", (req,res) => {
  const {username, password} = req.body;
  if(!username || !password){
    return res.status(400).json({message: "Username and password are required"});
  }
  if(isValid(username)){
    users.push({username, password});
    return res.status(200).json({message: "User registered successfully"});
  } else {
    return res.status(400).json({message: "Username already exists"});
  }
});

// Get the book list available in the shop
public_users.get('/',function (req, res) {
  const bookList = Object.values(books);
  if(bookList.length === 0){
    return res.status(404).json({message: "No books found"});
  }
  return res.json(bookList);
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn',function (req, res) {
  const isbn = req.params.isbn;
  if(books[isbn]){
    return res.json(books[isbn]);
  }
  else
    return res.status(404).json({message: "Book with ISBN " + isbn + " not found"});
 });
  
// Get book details based on author
public_users.get('/author/:author',function (req, res) {
  const author = req.params.author;
  const booksByAuthor = Object.values(books).filter(book => book.author === author);
  if(booksByAuthor.length > 0){
    return res.json(booksByAuthor);
  }
  else
    return res.status(404).json({message: "No books found for author " + author});
});

// Get all books based on title
public_users.get('/title/:title',function (req, res) {
  const title = req.params.title;
  const booksByTitle = Object.values(books).filter(book => book.title === title);
  if(booksByTitle.length > 0){
    return res.json(booksByTitle);
  }
  else
    return res.status(404).json({message: "No books found with title " + title});
});

//  Get book review
public_users.get('/review/:isbn',function (req, res) {
  const isbn = req.params.isbn;
  if(books[isbn]){
    if(!books[isbn].reviews || Object.keys(books[isbn].reviews).length === 0){
      return res.status(404).json({message: "No reviews found for book with ISBN " + isbn});
    }
    return res.json(books[isbn].reviews);
  }
  else
    return res.status(404).json({message: "Book with ISBN " + isbn + " not found"});
});

// TODO: Add code to get all book using async-await with AXIOS

const axios = require('axios');
public_users.get('/books', async (req, res) => {
  try {
    const response = await axios.get('http://localhost:5000/');
    return res.json(response.data);
  } catch (error) {
    return res.status(500).json({message: "Error fetching book list"});
  }
});

public_users.get('/books/isbn/:isbn', (req, res) => {
  const isbn = req.params.isbn;

  new Promise((resolve, reject) => {
    if (books[isbn]) {
      resolve(books[isbn]);
    } else {
      reject("Book not found");
    }
  })
    .then((book) => res.json(book))
    .catch((err) => res.status(404).json({ message: err }));
});

public_users.get('/books/author/:author', async (req, res) => {
  try {
    const author = req.params.author;
    const response = await axios.get(`http://localhost:5000/author/${author}`);
    return res.json(response.data);
  } catch (error) {
    return res.status(500).json({message: "Error fetching books by author"});
  }
});

public_users.get('/books/title/:title', async (req, res) => {
  try {
    const title = req.params.title;
    const response = await axios.get(`http://localhost:5000/title/${title}`);
    return res.json(response.data);
  } catch (error) {
    return res.status(500).json({message: "Error fetching books by title"});
  }
});

module.exports.general = public_users;
