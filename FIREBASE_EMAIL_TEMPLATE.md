# Танзими Паёми Email-и Бозсозии Парол дар Firebase

Барои тағироти паёми email-и бозсозии парол ба забони тоҷикӣ ва иваз кардани номи фиристанда, лутфан қадамҳои зеринро иҷро кунед:

## 1. Дар Firebase Console

1. Ба [Firebase Console](https://console.firebase.google.com/) равед
2. Лоиҳаи худро интихоб кунед
3. Дар менюи чап, **Authentication**-ро клик кунед
4. Ба таб **Templates** равед
5. **Password reset**-ро интихоб кунед

## 2. Тағироти Паём

### Сарлавҳа (Subject):
```
Бозсозии парол барои Китобхонаи Миллионер
```

### Матни Паём (Email Body):

```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 24px;">Китобхонаи Миллионер</h1>
  </div>
  
  <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
    <h2 style="color: #333; margin-top: 0;">Салом!</h2>
    
    <p style="color: #666;">
      Шумо дархост кардед, ки пароли ҳисоби худро дар <strong>Китобхонаи Миллионер</strong> бозсозед.
    </p>
    
    <p style="color: #666;">
      Барои бозсозии парол, лутфан пайванди зеринро пайравӣ кунед:
    </p>
    
    <div style="text-align: center; margin: 30px 0;">
      <a href="%LINK%" style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);">
        Бозсозии парол
      </a>
    </div>
    
    <p style="color: #666; font-size: 14px;">
      Агар шумо ин дархостро накарда бошед, ин паёмро нодида гиред. Пароли шумо тағйир намешавад.
    </p>
    
    <p style="color: #666; font-size: 14px;">
      <strong>Эзоҳ:</strong> Ин пайванд танҳо барои 1 соат эътибор дорад.
    </p>
    
    <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
    
    <p style="color: #999; font-size: 12px; text-align: center; margin: 0;">
      Барои саволҳо ва дастгирӣ, лутфан бо мо тамос гиред.<br>
      © 2024 Китобхонаи Миллионер. Ҳамаи ҳуқуқҳо ҳифз шудаанд.
    </p>
  </div>
</body>
</html>
```

### Матни Plain Text (барои клиентҳои email-и содда):

```
Салом!

Шумо дархост кардед, ки пароли ҳисоби худро дар Китобхонаи Миллионер бозсозед.

Барои бозсозии парол, лутфан пайванди зеринро пайравӣ кунед:

%LINK%

Агар шумо ин дархостро накарда бошед, ин паёмро нодида гиред. Пароли шумо тағйир намешавад.

Эзоҳ: Ин пайванд танҳо барои 1 соат эътибор дорад.

Барои саволҳо ва дастгирӣ, лутфан бо мо тамос гиред.
© 2024 Китобхонаи Миллионер. Ҳамаи ҳуқуқҳо ҳифз шудаанд.
```

## 3. Тағироти Action URL

Дар қисми **Action URL**, ин URL-ро иваз кунед:

```
https://your-domain.com/reset-password
```

Ё агар дар development ҳастед:

```
http://localhost:5173/reset-password
```

## 4. Номи Фиристанда (Sender Name)

Дар қисми **Sender name**, инро иваз кунед:

```
Китобхонаи Миллионер
```

## 5. Email-и Фиристанда (Sender Email)

Дар қисми **Sender email**, инро иваз кунед:

```
noreply@millionaires-library.com
```

Ё агар домени шумо дигаре дорад, онро истифода баред.

## 6. Нигоҳ доштани тағиротҳо

Пас аз тағиротҳо, тугмаи **Save**-ро клик кунед.

## Эзоҳҳо:

- `%LINK%` - Firebase автоматикӣ инро бо пайванди воқеӣ иваз мекунад
- `%EMAIL%` - Email-и корбар
- `%DISPLAY_NAME%` - Номи корбар (агар мавҷуд бошад)

## Санҷиш:

Пас аз тағиротҳо, дархости бозсозии паролро талаб кунед ва паёми email-ро санҷед, ки оё бо забони тоҷикӣ ва бо номи "Китобхонаи Миллионер" фиристода мешавад.


