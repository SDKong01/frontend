# Guía Rápida: Escribir Firmas de Mock

## 🎯 Sistema Mejorado

La función `generateMockKey` ahora maneja:
- ✅ Strings, números, booleans
- ✅ **Objetos/JSON** (con keys ordenadas automáticamente)
- ✅ Arrays
- ✅ null/undefined
- ✅ Objetos anidados

## 📝 Cómo Escribir Firmas Manualmente

### 1. Parámetros Simples (strings, números)

```typescript
// Llamada
fetchData('clickhouse', 'default', 'sales_monthly')

// Firma en datasetMocks.ts
"fetchData:clickhouse:default:sales_monthly": [ /* datos */ ]
```

### 2. Con Objeto Vacío

```typescript
// Llamada
fetchData('clickhouse', 'default', 'sales_monthly', {})

// Firma en datasetMocks.ts
"fetchData:clickhouse:default:sales_monthly:{}": [ /* datos */ ]
```

### 3. Con Objeto con Datos

```typescript
// Llamada
fetchData('clickhouse', 'default', 'sales', { region: 'North', year: 2023 })

// Firma en datasetMocks.ts (⚠️ keys ORDENADAS alfabéticamente)
"fetchData:clickhouse:default:sales:{\"region\":\"North\",\"year\":2023}": [ /* datos */ ]
```

**Tip:** Usa comillas simples para la key y comillas dobles escapadas para el JSON:
```typescript
'fetchData:clickhouse:default:sales:{"region":"North","year":2023}': [ /* datos */ ]
```

### 4. Con null o undefined

```typescript
// Llamada
fetchData('clickhouse', 'default', 'sales', null)

// Firma en datasetMocks.ts
"fetchData:clickhouse:default:sales:null": [ /* datos */ ]
```

### 5. Con Arrays

```typescript
// Llamada
fetchData('clickhouse', 'default', 'sales', [1, 2, 3])

// Firma en datasetMocks.ts
"fetchData:clickhouse:default:sales:[1,2,3]": [ /* datos */ ]
```

## 🔍 Método Fácil: Copiar de la Consola

**La forma más fácil de obtener la firma exacta:**

1. Ejecuta tu código SIN el mock
2. Mira la consola del navegador
3. Verás: `⚠️ No mock found for: fetchData:clickhouse:default:sales:{"region":"North"}`
4. Copia esa firma exacta
5. Agrégala a `datasetMocks.ts`:

```typescript
export const datasetMocks: Record<MockKey, MockResponse> = {
    // ... otros mocks ...
    
    // Pega aquí la firma copiada
    "fetchData:clickhouse:default:sales:{\"region\":\"North\"}": [
        { date: "2023-01", sales: 10000 }
    ],
};
```

## 🛠️ Helper: Generar Firma desde Consola

Puedes usar la función helper en la consola del navegador:

```typescript
import { generateSignature } from '@/services/senna/mlFlow/mocks/datasetMocks';

// Generar firma
console.log(generateSignature('fetchData', 'clickhouse', 'default', 'sales', { region: 'North' }));
// Output: "fetchData:clickhouse:default:sales:{"region":"North"}"

// Copiar y pegar en datasetMocks.ts
```

## 📋 Ejemplos Completos

### Ejemplo 1: Sin parámetros opcionales

```typescript
// Archivo: datasetMocks.ts
"fetchOutliers:clickhouse:default:sales_monthly:sales:date": [
    { "Calendar Date": "2023-02-14", value: 25000, is_outlier: true, z_score: 3.5 }
]

// Llamada que coincide:
fetchOutliers('clickhouse', 'default', 'sales_monthly', 'sales', 'date')
```

### Ejemplo 2: Con objeto de replacements vacío

```typescript
// Archivo: datasetMocks.ts
"fetchData:clickhouse:default:sales:{}": [
    { date: "2023-01", sales: 10000 }
]

// Llamada que coincide:
fetchData('clickhouse', 'default', 'sales', {})
```

### Ejemplo 3: Con múltiples campos en objeto

```typescript
// Archivo: datasetMocks.ts (keys ordenadas: limit -> offset -> region)
'fetchData:clickhouse:default:sales:{"limit":10,"offset":0,"region":"North"}': [
    { date: "2023-01", sales: 10000 }
]

// Llamada que coincide (el orden no importa en la llamada, se ordenan automáticamente):
fetchData('clickhouse', 'default', 'sales', { region: 'North', limit: 10, offset: 0 })
```

### Ejemplo 4: Con objeto anidado

```typescript
// Archivo: datasetMocks.ts
'fetchData:clickhouse:default:sales:{"filters":{"region":"North","year":2023}}': [
    { date: "2023-01", sales: 10000 }
]

// Llamada que coincide:
fetchData('clickhouse', 'default', 'sales', { 
    filters: { 
        region: 'North', 
        year: 2023 
    } 
})
```

## ⚠️ Importante: Orden de Keys

Los objetos se serializan con **keys ordenadas alfabéticamente** para garantizar consistencia.

**Incorrecto:**
```typescript
// ❌ Esto NO coincidirá
"fetchData:x:y:z:{\"year\":2023,\"region\":\"North\"}"  // year antes de region
```

**Correcto:**
```typescript
// ✅ Esto SÍ coincidirá
"fetchData:x:y:z:{\"region\":\"North\",\"year\":2023}"  // region antes de year (alfabético)
```

**Solución fácil:** Deja que la consola te diga la firma exacta y cópiala.

## 🎯 Flujo de Trabajo Recomendado

1. **Escribe tu código** con la llamada a la función
2. **Ejecuta** con mocks activados (`NEXT_PUBLIC_USE_DATASET_MOCKS=true`)
3. **Mira la consola** - verás: `⚠️ No mock found for: ...`
4. **Copia la firma** exacta que aparece
5. **Pégala** en `datasetMocks.ts` y agrega los datos:

```typescript
"LA_FIRMA_COPIADA_AQUI": [
    // Tus datos mock
],
```

6. **Recarga** la página - ahora el mock funcionará

## 🧪 Verificar que una Firma Existe

```typescript
import { listAvailableMocks } from '@/services/senna/mlFlow/mocks/datasetMocks';

const mocks = listAvailableMocks();
console.log('Mocks disponibles:', mocks);

// Buscar una específica
const exists = mocks.includes('fetchData:clickhouse:default:sales:{}');
console.log('Existe?', exists);
```

## 💡 Tips

1. **Usa comillas simples** para la key del mock cuando incluya JSON:
   ```typescript
   'fetchData:x:y:{"key":"value"}': [ /* data */ ]
   ```

2. **Copia desde la consola** siempre que sea posible - es más confiable

3. **Los objetos vacíos** se escriben como `{}`

4. **null es diferente de undefined** es diferente de `{}`:
   - `null` → `"fetchData:x:y:null"`
   - `undefined` → `"fetchData:x:y:undefined"`
   - `{}` → `"fetchData:x:y:{}"`

5. **La consola es tu amiga** - siempre te dice la firma exacta que busca
