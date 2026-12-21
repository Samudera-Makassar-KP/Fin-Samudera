import React, { useEffect } from 'react'
import Layout from './Layout'
import DashboardSummary from '../components/DashboardSummary'

const RingkasanPage = () => {
    const uid = localStorage.getItem('userUid')
    const role = localStorage.getItem('userRole')

    useEffect(() => {
        document.title = 'Ringkasan - Samudera Indonesia'
    }, [])

    return (
        <div>
            <Layout>
                <div className="container mx-auto py-10 md:py-8">
                    <DashboardSummary uid={uid} role={role} />
                </div>
            </Layout>
        </div>
    )
}

export default RingkasanPage
