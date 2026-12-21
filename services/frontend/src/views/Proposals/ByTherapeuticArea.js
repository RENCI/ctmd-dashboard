import React, { useState, useEffect, useContext, useRef } from 'react'
import { StoreContext } from '../../contexts/StoreContext'
import { Title } from '../../components/Typography'
import { BrowseMenu, ChartOptions } from '../../components/Menus'
import { Grid, Card, CardHeader, CardContent } from '@material-ui/core'
import { ProposalsPieChart, ProposalsBarChart, ChartExportButton } from '../../components/Charts'
import { CircularLoader } from '../../components/Progress/Progress'
import { ProposalsTable } from '../../components/Tables'
import { SettingsContext } from '../../contexts/SettingsContext'
import { useProposals } from '../../hooks'

export const ProposalsByTherapeuticArea = props => {
    const [store, ] = useContext(StoreContext)
    const [settings] = useContext(SettingsContext)
    const proposals = useProposals()
    const [proposalsByTherapeuticArea, setProposalsByTherapeuticArea] = useState()
    const [displayedProposals, setDisplayedProposals] = useState()
    const [tableTitle, setTableTitle] = useState('')
    const [chartType, setChartType] = useState('pie')
    const [chartSorting, setChartSorting] = useState('alpha')
    const [hideEmptyGroups, setHideEmptyGroups] = useState(settings.charts.hideEmptyGroups)
    const tableRef = useRef(null)
    const chartRef = useRef(null)
    
    useEffect(() => {
        if (proposals && store.therapeuticAreas) {
            let areas = store.therapeuticAreas.map(({ description }) => ({ name: description, proposals: [] }))
            proposals.forEach(proposal => {
                const index = areas.findIndex(({ name }) => name === proposal.therapeuticArea)
                if (index >= 0) areas[index].proposals.push(proposal)
            })
            if (hideEmptyGroups) areas = areas.filter(area => area.proposals.length > 0)
            setProposalsByTherapeuticArea(areas)
        }
    }, [proposals, store.therapeuticAreas, hideEmptyGroups])

    const selectProposals = (props) => {
        if (props.data) props = props.data  // Patch for issue #23
        const index = proposalsByTherapeuticArea.findIndex(area => area.name === props.id)
        setTableTitle('Therapeutic Area: ' + props.id)
        setDisplayedProposals(proposalsByTherapeuticArea[index].proposals)
        scrollToTable()
    }
    
    const handleSelectGraphType = (event, type) => setChartType(type)
    const handleSelectGraphSorting = (event, sorting) => setChartSorting(sorting)
    const handleToggleHideEmptyGroups = event => setHideEmptyGroups(event.target.checked)

    const scrollToTable = () => {
        setTimeout(() => tableRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' }), 500)
    }

    return (
        <div>
            <Title>
                <Grid container>
                    <Grid item style={{ flex: 1 }}>
                        Proposals by Therapeutic Area
                    </Grid>
                    <Grid item>
                        <BrowseMenu />
                    </Grid>
                </Grid>
            </Title>

            <Grid container spacing="4">

                <Grid item xs={ 12 }>
                    <Card ref={ chartRef }>
                        <CardHeader action={
                            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                <span data-export-ignore="true">
                                    <ChartOptions
                                        sortingSelectionHandler={ handleSelectGraphSorting } currentSorting={ chartSorting }
                                        typeSelectionHandler={ handleSelectGraphType } currentType={ chartType }
                                        toggleHideEmptyGroupsHandler={ handleToggleHideEmptyGroups } hideEmptyGroups={ hideEmptyGroups }
                                    />
                                </span>
                                <ChartExportButton targetRef={ chartRef } filename="proposals-by-therapeutic-area" />
                            </div>
                        } />
                        <CardContent>
                            {
                                proposalsByTherapeuticArea && chartType === 'pie'
                                && <ProposalsPieChart proposals={ proposalsByTherapeuticArea } clickHandler={ selectProposals } height={ 600 } sorting={ chartSorting } />
                            }
                            {
                                proposalsByTherapeuticArea && chartType === 'bar'
                                && <ProposalsBarChart proposals={ proposalsByTherapeuticArea } clickHandler={ selectProposals } height={ 700 } sorting={ chartSorting } />
                            }
                            { !proposalsByTherapeuticArea && <CircularLoader /> }
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={ 12 }>
                    <div ref={ tableRef }></div>
                    <ProposalsTable title={ tableTitle } proposals={ displayedProposals } paging={ false } />
                </Grid>

            </Grid>

        </div>
    )
}
