const redis = require('redis');
const mysql = require('mysql2/promise');

//CONFIGURAR INICIALIZACI[ON]

const redisCredentials = {
    password: '00J2v5CKk8vaxYPuBDepBict2fHDOJKj',
    socket:{
        host: 'car-table-gorgeous-23436.db.redis.io',
        port: 11905,
    }
}

const mysqlCredentials = {
    host:'localhost',
    user:'dominik',
    password:'santiago',
    port:3306,
    database:'taller_redis'
}

async function obtenerProductos(){
    //CONEXIONES
    const redisClient = redis.createClient(redisCredentials);
    let mysqlConnection;

    try {
        await redisClient.connect();
        console.log('Ola redis');

        mysqlConnection = await mysql.createConnection(mysqlCredentials);
        console.log('Ola miscle');
    }catch(e){
        console.error('Trono pq: \n', e);
    }

    const cacheKey = 'productos:todos';

    console.time('tiempo de ejecucion')
    const cacheDate = await redisClient.get(cacheKey);

    if(cacheDate){
        console.log('Datos de la cache: ', cacheDate);
        console.timeEnd('tiempo de ejecucion');
        await redisClient.disconnect();
        await mysqlConnection.end();
        return;
    }

    //CONSULTA A BD
    console.warn('No hay cache, consultando...');
    const [productos] = await mysqlConnection.query('select * from producos');
    console.log('Datos en BD: ', productos);
    console.timeEnd('tiempo de ejecucion');

    //CARGAR A REDIS, expiracion de 15s

    await redisClient.set(cacheKey, JSON.stringify(productos), {
        EX: 15
    })
    redisClient.disconnect();
    mysqlConnection.end();
    return;
}

obtenerProductos();