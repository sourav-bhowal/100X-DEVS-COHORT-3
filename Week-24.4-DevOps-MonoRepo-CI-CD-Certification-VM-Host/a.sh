ssh -i ~/.ssh/id_rsa_linode root@172.232.105.165
          cd Week-24.4-DevOps-MonoRepo-CI-CD-Certification/ && git pull
          pnpm install
          pnpm run build
          pm2 restart fe-server
          pm2 restart http-server
          pm2 restart ws-server


