import express from "express";
import bodyParser from "body-parser";
import multer from "multer";

const app = express();
const port = 3000;
const upload = multer({ dest: "uploads/" });

app.set("view engine", "ejs");

// Middleware //
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));

// Blog //

/*Upload image */
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads')
  },
   filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

app.post('/viewBlog', upload.single('image'), function (req, res, next) {

});


/* Constructs Blogs */

// Blog data storage //
let blogs = [];

// Blog constructor //
function blog(category, title, content, image) {
  this.id = Date.now()
  this.category = category;
  this.title = title;
  this.content = content;
  this.image = image;
  this.rawDate = new Date();
  this.date = this.rawDate.toLocaleString();
}

/* Add Blog to array */
function addBlog(category, title, content, image) {
  let newBlog = new blog(category, title, content, image);
  blogs.push(newBlog);
  return newBlog;
}



//Create New Blog //
app.post("/submit", upload.single("image"), (req, res) => {
  const { category, title, content } = req.body;

  let imagePath = null;
  if (req.file) {
    imagePath = '/uploads/' + req.file.filename;
  }



  const newBlog = addBlog(category, title, content, imagePath);
  res.redirect(`/viewBlog/${newBlog.id}`);
});


// Delete Blog //
app.post("/delete", (req, res) => {
  const id = parseInt(req.body.id);
  blogs = blogs.filter(blog => blog.id !== id);
  res.redirect("/");
});

// Edit Blog //
app.get("/editBlog/:id",  (req,res) => {
  const blogId = parseInt(req.params.id);
  const blog = blogs.find(b => b.id === blogId);

  if (blog) {
    res.render("newBlog.ejs", {
      page: 'newBlog',
      id: blogId,
      category: blog.category,
      title: blog.title,
      content: blog.content,
      image: blog.image
    });
  } else {
    res.render("newBlog", {
    page: 'newBlog',
    category: "", 
    title: "",
    content: "",
    image: "",
    blog: null
  });
  }

 
  });

// Update Blog//

app.post("/update", upload.single("image"), (req, res) => {
    const blogId = parseInt(req.body.id);
    const blogToUpdate = blogs.find(b => b.id === blogId);

    if (blogToUpdate) {
        blogToUpdate.category = req.body.category;
        blogToUpdate.title = req.body.title;
        blogToUpdate.content = req.body.content;
        
        // 💡 Check for the remove image flag
        if (req.body.removeImage === 'true') {
            blogToUpdate.image = ''; // Set the image to an empty string to remove it
        } 
        // Check if a new image was uploaded
        else if (req.file) {
            blogToUpdate.image = '/uploads/' + req.file.filename;
        }

        res.redirect(`/viewBlog/${blogToUpdate.id}`);
    } else {
        res.status(404).send("Error: Blog not found for update.");
    }
});


// Navigation //
app.get("/", (req, res) => {
  res.render("home.ejs", {page: 'home', blogs: blogs });
});

app.get("/gallery", (req, res) => {
  res.render("gallery.ejs", {page: 'gallery', blogs: blogs });
});

app.get("/training", (req, res) => {
  const trainingBlogs = blogs.filter(blog => blog.category === 'Training');
  res.render("training.ejs", {page: 'training', blogs: trainingBlogs });
});

app.get("/health", (req, res) => {
  const trainingBlogs = blogs.filter(blog => blog.category === 'Health');
  res.render("health.ejs", { page: 'health', blogs: trainingBlogs });
});

app.get("/food", (req, res) => {
  const trainingBlogs = blogs.filter(blog => blog.category === 'Food');
  res.render("food.ejs", { page: 'food', blogs: trainingBlogs });
});

app.get("/lifestyle", (req, res) => {
  const trainingBlogs = blogs.filter(blog => blog.category === 'Lifestyle');
  res.render("lifestyle.ejs", { page: 'lifestyle', blogs: trainingBlogs });
});

app.get("/breeds", (req, res) => {
  const trainingBlogs = blogs.filter(blog => blog.category === 'Breeds');
  res.render("breeds.ejs", { page: 'breeds', blogs: trainingBlogs });
});

app.get("/stories", (req, res) => {
  const trainingBlogs = blogs.filter(blog => blog.category === 'Stories');
  res.render("stories.ejs", { page: 'stories', blogs: trainingBlogs });
});

app.get("/newBlog", (req, res) => {
  res.render("newBlog", {
    page: 'newBlog',
    category: "", 
    title: "",
    content: "",
    image: "",
    blog: null
  });
});

app.get("/viewBlog/:id", (req, res) => {
  const blogId = parseInt(req.params.id);
  const blog = blogs.find(b => b.id === blogId);

  res.render("viewBlog.ejs", {
    page: '',
    blog: blog, 
    title: blog.title,
    category: blog.category,
    content: blog.content,
    image: blog.image,
    date: blog.date
  });
});

app.listen(port, () => {
  console.log(`Listening on port ${port}`);
});
