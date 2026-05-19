<?php
// Error Reporting Turn On
//===============Do Not Change Me Start=======================//
ini_set('error_reporting', E_ALL);
ini_set('post_max_size', '5M');
ini_set('upload_max_filesize', '5M');
//===============Do Not Change Me End========================//

//=============== CHANGE Me Carefully Start =======================//

// Host Name 99% Web Hosting Hostname is localhost
$dbhost = 'localhost' ;

// Database Name
$dbname = 'uttgocom_uttaraditguide' ;

// Database Username
$dbuser = 'uttgocom_uttaraditguide' ;

// Database Password
$dbpass = 'njmW9TH5gcD9wTtS22KE' ;

//=============== Google ReCaptcha Verification Start=======================//

// Login to your Google Account, Go to https://www.google.com/recaptcha/admin/create , Read Documentation and Update this File

// Google ReCaptcha V2 Site Key
define("SITE_KEY", "6LcSPb4nAAAAAJ4SkafoYuc1pS_evq_oI1QEJodP");

// Google ReCaptcha V2 Secret Key
define("SECRET_KEY", "6LcSPb4nAAAAAH6f-1b8hsU_xQfLf6tplmnPbh4G");

//=============== Google ReCaptcha Verification End=======================//

//=============== CHANGE Me Carefully End  =======================//

// +++++++++++++++++++READ ME CAREFULLY++++++++++++++++++++++++++

// 1) Defining base url , replace https://yourwebsite.com/ with your website name
// 2) If you want to Put inside any folder like image folder, then your URL should be https://yourwebsite.com/image/
// 3) Note : put forward slash / at the end of your folder name otherwise script won't work.
// 4) If you want to Put this script in your Root Folder without any folder then your BASE_URL line is below
// 5) define("BASE_URL", "https://yourwebsite.com/");

//=============== CHANGE Me Carefully Start =======================//
define("BASE_URL", "https://www.uttgo.com/");
//=============== CHANGE Me Carefully End  =======================//

// Defining Admin url Note : Do not change this otherwise script won't work.

//===============Do Not Change Me Start=======================//
define("ADMIN_URL", BASE_URL . "admin/");
//===============Do Not Change Me End========================//


try {
	$pdo = new PDO("mysql:host={$dbhost};dbname={$dbname};charset=utf8", $dbuser, $dbpass);
	$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
}
catch( PDOException $exception ) {
	echo "Connection error :" . $exception->getMessage();
}
?>