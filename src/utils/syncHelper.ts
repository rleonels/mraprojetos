// WebSocket and Database real-time sync utility
export async function syncClientsToServer(clients: any[]) {
  try {
    await fetch("/api/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: clients })
    });
  } catch (err) {
    console.error("Erro ao sincronizar clientes para o servidor:", err);
  }
}

export async function syncServicesToServer(services: any[]) {
  try {
    await fetch("/api/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: services })
    });
  } catch (err) {
    console.error("Erro ao sincronizar serviços ao servidor:", err);
  }
}

// Global WebSocket setup to handle real-time broadcasts
let socket: WebSocket | null = null;
let reconnectTimer: any = null;

export function initRealtimeSync() {
  if (socket) return;

  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const host = window.location.host;
  const wsUrl = `${protocol}//${host}/ws`;

  console.log(`Conectando ao canal de sinc real-time em: ${wsUrl}`);

  try {
    socket = new WebSocket(wsUrl);

    socket.onopen = async () => {
      console.log("Conectado ao canal de sinc real-time!");
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
      
      // Perform initial bidirectional sync
      await performInitialSync();
    };

    socket.onmessage = async (event) => {
      try {
        const message = JSON.parse(event.data);
        console.log("Mensagem de sinc recebida:", message);

        if (message.type === "reload") {
          if (message.target === "clients") {
            const res = await fetch("/api/clients");
            const result = await res.json();
            if (result.success && Array.isArray(result.data)) {
              localStorage.setItem("mr_clients_list", JSON.stringify(result.data));
              // Dispatch custom event for components to react to immediately
              window.dispatchEvent(new CustomEvent("sync_clients", { detail: result.data }));
            }
          } else if (message.target === "services") {
            const res = await fetch("/api/services");
            const result = await res.json();
            if (result.success && Array.isArray(result.data)) {
              localStorage.setItem("mr_services_list", JSON.stringify(result.data));
              // Dispatch custom event for components to react to immediately
              window.dispatchEvent(new CustomEvent("sync_services", { detail: result.data }));
            }
          } else if (message.target === "schedulings") {
            window.dispatchEvent(new CustomEvent("sync_schedulings"));
          } else if (message.target === "users") {
            window.dispatchEvent(new CustomEvent("sync_users"));
          }
        }
      } catch (err) {
        console.error("Erro ao processar mensagem de sinc:", err);
      }
    };

    socket.onclose = () => {
      console.log("Conexão de sinc encerrada. Tentando reconectar...");
      socket = null;
      // Schedule reconnect in 3 seconds
      if (!reconnectTimer) {
        reconnectTimer = setTimeout(initRealtimeSync, 3000);
      }
    };

    socket.onerror = (error) => {
      console.error("Erro na conexão WebSocket real-time:", error);
    };
  } catch (err) {
    console.error("Falha ao instanciar WebSocket:", err);
    if (!reconnectTimer) {
      reconnectTimer = setTimeout(initRealtimeSync, 5000);
    }
  }
}

// Initial sync on connection
async function performInitialSync() {
  try {
    // 1. Sync Clients
    const localClientsRaw = localStorage.getItem("mr_clients_list");
    const localClients = localClientsRaw ? JSON.parse(localClientsRaw) : [];

    const resClients = await fetch("/api/clients");
    const resultClients = await resClients.json();
    
    if (resultClients.success && Array.isArray(resultClients.data)) {
      if (resultClients.data.length === 0 && localClients.length > 0) {
        // Upload local data to empty server database
        console.log("Migrando dados de clientes locais para o servidor...");
        await syncClientsToServer(localClients);
      } else if (resultClients.data.length > 0) {
        // Use server data as source of truth
        localStorage.setItem("mr_clients_list", JSON.stringify(resultClients.data));
        window.dispatchEvent(new CustomEvent("sync_clients", { detail: resultClients.data }));
      }
    }

    // 2. Sync Services
    const localServicesRaw = localStorage.getItem("mr_services_list");
    const localServices = localServicesRaw ? JSON.parse(localServicesRaw) : [];

    const resServices = await fetch("/api/services");
    const resultServices = await resServices.json();

    if (resultServices.success && Array.isArray(resultServices.data)) {
      if (resultServices.data.length === 0 && localServices.length > 0) {
        // Upload local services data to empty server database
        console.log("Migrando dados de serviços locais para o servidor...");
        await syncServicesToServer(localServices);
      } else if (resultServices.data.length > 0) {
        // Use server data as source of truth
        localStorage.setItem("mr_services_list", JSON.stringify(resultServices.data));
        window.dispatchEvent(new CustomEvent("sync_services", { detail: resultServices.data }));
      }
    }
  } catch (err) {
    console.error("Erro na sincronização inicial do banco de dados:", err);
  }
}
