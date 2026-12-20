#!/bin/bash
echo kali | sudo -S sed -i '/include("config.inc.php");/a mysqli_report(MYSQLI_REPORT_OFF);' /var/www/html/bWAPP/install.php
