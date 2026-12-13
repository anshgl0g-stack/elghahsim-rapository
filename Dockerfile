FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# بناء الواجهة الأمامية (dist)
RUN npm run build

EXPOSE 3000

# تشغيل السيرفر في وضع الإنتاج (نفس بيئة الاستضافة الحقيقية)
CMD ["npm", "start"]
