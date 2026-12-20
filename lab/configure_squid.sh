#!/bin/bash
echo kali | sudo -S sed -i 's/# http_access allow localnet/http_access allow localnet/' /etc/squid/squid.conf
echo kali | sudo -S service squid start
