#!/bin/bash
echo kali | sudo -S sh -c 'mariadb -u root --batch < /tmp/create_bwapp_native.sql'
