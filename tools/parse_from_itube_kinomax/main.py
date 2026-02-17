import json
import os
import paramiko
import requests
import time
import logging
from tqdm import tqdm

# Настройка логирования
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s",
    handlers=[logging.FileHandler("download.log"), logging.StreamHandler()],
)

# Словарь соответствия server_group_id и путей
SERVER_PATHS = {
    "7": "/srv/www/istorage08-01.rtrk.kz/htdocs/",
    "9": "/srv/www/istorage08-02.rtrk.kz/htdocs/",
    "8": "/srv/www/istorage08-03.rtrk.kz/htdocs/",
    "5": "/srv/www/istorage08-04.rtrk.kz/htdocs/",
    "6": "/srv/www/istorage08-05.rtrk.kz/htdocs/",
}


def get_folder_path(video_id):
    """Вычисляет путь к папке на основе ID"""
    return str((video_id // 1000) * 1000)


def process_id(video_id):
    try:
        video_id = int(video_id)
        logging.info(f"Начинаем обработку ID: {video_id}")

        # Получаем JSON с API
        api_url = f"https://itube-api.rtrk.kz/videos/{video_id}/"
        logging.info(f"Отправляем запрос к API: {api_url}")
        response = requests.get(api_url)
        data = response.json()
        logging.info(f"Получены данные от API для ID {video_id}")

        # Получаем название директории и server_group_id из JSON
        new_filename = data["dir"]
        server_group_id = str(data["server_group_id"])  # Преобразуем в строку
        logging.info(f"Получено новое имя файла: {new_filename}")
        logging.info(f"Server group ID: {server_group_id}")

        if server_group_id not in SERVER_PATHS:
            raise Exception(f"Неизвестный server_group_id: {server_group_id}")

        # Формируем точный путь к файлу
        folder_path = get_folder_path(video_id)
        server_path = SERVER_PATHS[server_group_id]
        file_path = f"{server_path}{folder_path}/{video_id}/{video_id}_premiumfhd.mp4"
        logging.info(f"Сформирован путь к файлу: {file_path}")

        # Подключаемся к серверу по SSH
        logging.info("Подключаемся к серверу по SSH")
        ssh = paramiko.SSHClient()
        ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
        ssh.connect("89.223.4.151", username="dl", password="reWg01")
        logging.info("SSH подключение установлено успешно")

        # Проверяем существование файла
        stdin, stdout, stderr = ssh.exec_command(
            f"test -f {file_path} && echo 'exists'"
        )
        file_exists = stdout.read().decode().strip() == "exists"

        if file_exists:
            logging.info(f"Файл найден по пути: {file_path}")

            # Создаем SFTP клиент
            logging.info("Создаем SFTP подключение")
            sftp = ssh.open_sftp()
            # Скачиваем файл
            local_path = f"{video_id}_1080p.mp4"
            logging.info(f"Начинаем скачивание файла в: {local_path}")

            # Получаем размер файла
            file_size = sftp.stat(file_path).st_size

            # Создаем прогресс-бар
            with tqdm(
                total=file_size,
                unit="B",
                unit_scale=True,
                desc=f"Скачивание {video_id}",
            ) as pbar:

                def callback(bytes_transferred, total_bytes):
                    pbar.update(bytes_transferred - pbar.n)

                sftp.get(file_path, local_path, callback=callback)

            logging.info("Файл успешно скачан")
            # Создаем папку для сохранения файла
            os.makedirs("downloads", exist_ok=True)
            # Переименовываем файл и перемещаем в папку downloads
            new_path = os.path.join("downloads", f"{new_filename}.mp4")
            logging.info(f"Переименовываем и перемещаем файл в: {new_path}")
            try:
                os.rename(local_path, new_path)
            except OSError:
                # Если возникла ошибка с симлинком, копируем файл и удаляем оригинал
                import shutil

                shutil.copy2(local_path, new_path)
                os.remove(local_path)
            logging.info("Файл успешно переименован и перемещен")
            # Закрываем SFTP
            sftp.close()
            logging.info("SFTP подключение закрыто")
            # Обновляем файлы new.txt и done.txt
            logging.info("Обновляем файлы new.txt и done.txt")
            with open("new.txt", "r") as f:
                lines = f.readlines()
            with open("new.txt", "w") as f:
                f.writelines([line for line in lines if str(video_id) not in line])

            with open("done.txt", "a") as f:
                f.write(f"{video_id}\n")

            logging.info(f"Успешно обработан ID: {video_id}")

        else:
            logging.warning(f"Файл для ID {video_id} не найден по пути {file_path}")

        ssh.close()
        logging.info("SSH подключение закрыто")

    except Exception as e:
        logging.error(f"Ошибка при обработке ID {video_id}: {str(e)}")


def main():
    logging.info("Запуск программы")
    while True:
        if os.path.exists("new.txt"):
            with open("new.txt", "r") as f:
                ids = f.readlines()

            if ids:
                video_id = ids[0].strip()
                logging.info(f"Найден новый ID для обработки: {video_id}")
                process_id(video_id)
            else:
                logging.info("Файл new.txt пуст, ожидаем новые ID")
        else:
            logging.warning("Файл new.txt не найден")

        logging.info("Ожидание 60 секунд перед следующей проверкой")
        time.sleep(60)  # Пауза 60 секунд между проверками


if __name__ == "__main__":
    main()
