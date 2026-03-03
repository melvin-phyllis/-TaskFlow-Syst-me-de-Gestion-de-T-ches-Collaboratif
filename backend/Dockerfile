# Stage 1: base PHP image
FROM php:8.2-fpm-alpine AS base

RUN apk add --no-cache \
    bash \
    curl \
    git \
    libpng-dev \
    libzip-dev \
    oniguruma-dev \
    zip \
    unzip

RUN docker-php-ext-install \
    pdo \
    pdo_mysql \
    mbstring \
    exif \
    pcntl \
    bcmath \
    gd \
    zip

COPY --from=composer:2.7 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

# Stage 2: development
FROM base AS development
COPY . .
RUN composer install --no-interaction --prefer-dist
RUN chmod -R 775 storage bootstrap/cache
CMD ["php-fpm"]

# Stage 3: production
FROM base AS production
COPY . .
RUN composer install --no-interaction --prefer-dist --no-dev --optimize-autoloader
RUN php artisan config:cache && \
    php artisan route:cache && \
    php artisan view:cache
RUN chmod -R 775 storage bootstrap/cache
CMD ["php-fpm"]
