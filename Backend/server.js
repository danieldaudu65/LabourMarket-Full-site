const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');
const { createServer } = require('http');
dotenv.config();





const app = express();
const httpServer = createServer(app);

// Set the strictQuery parameter to true
mongoose.set('strictQuery', true);

// connect mongoose to database
mongoose.connect(process.env.MONGO_URI);

const con = mongoose.connection;
con.on('open', error => {
    if(!error){
        console.log('DB connection successful');
    }else{
        console.log(`DB connection failed with error: ${error}`);
    }
});

const domainsFromEnv = process.env.CORS_DOMAINS || "";
const whitelist = domainsFromEnv.split(",").map(item => item.trim());
const corsOptions = {
    origin: (origin, callback) => {
        if(!origin || whitelist.indexOf(origin) !== -1){
            callback(null, true);
        }else{
            callback(new Error("Not Allowed by CORS"));
        }
    },
    credentials: true
}

app.use(cors(corsOptions));

const bodyParser = require('body-parser');
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({
  extended: true
}));

app.use(cookieParser());

// user routes
app.use('/user_auth', require('./routes/user/auth'));
app.use('/user_notification', require('./routes/user/notification'));
app.use('/user_bug_report', require('./routes/user/bug_report'));
app.use('/user_profile', require('./routes/user/profile'));
app.use('/user_faqs', require('./routes/user/faqs'));
app.use('/user_job', require('./routes/user/job'));
app.use('/user_advert', require('./routes/user/advert'));
app.use('/user_artisan', require('./routes/user/artisan'));
app.use('/user_review', require('./routes/user/review'));
app.use('/user_chat', require('./routes/user/chat'));
app.use('/user_payment', require('./routes/user/payment'));
app.use('/user_subscription', require('./routes/user/subscription'));

// admin routes
app.use('/admin_faqs', require('./routes/admin/faqs'));
app.use('/admin_advert', require('./routes/admin/advert'));
app.use('/admin_auth', require('./routes/admin/auth'));
app.use('/admin_role', require('./routes/admin/role'));
app.use('/admin_profile', require('./routes/admin/profile'));
app.use('/admin_master_admin', require('./routes/admin/master_admin'));
app.use('/admin_bug_report', require('./routes/admin/bug_report'));
app.use('/admin_user', require('./routes/admin/user'));
app.use('/admin_chat', require('./routes/admin/chat'));
app.use('/admin_revenue', require('./routes/admin/revenue'));
app.use('/admin_dashboard', require('./routes/admin/dashboard'));
app.use('/admin_verification_request', require('./routes/admin/verification_request'));
app.use('/admin_settings', require('./routes/admin/settings'));

// help and feedback routes
app.use('/help_feedback', require('./routes/help_feedback/help_feedback'));

// agora routes
app.use('/admin_agora_generate_token', require('./agora/generate_token'));
app.use('/admin_agora_notification', require('./agora/notification'));


const {HttpServer} = require('./websocket');
HttpServer(httpServer);

const PORT = process.env.PORT || 2000;
httpServer.listen(PORT, () => console.log(`Server started on PORT ${PORT}`));